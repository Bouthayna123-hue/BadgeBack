import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './shemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SkillsService } from '../skills/skills.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private skillsService: SkillsService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userModel.findOne({ email: createUserDto.email });
    if (existingUser) throw new ConflictException('Email already used');

    // Process skills: ensure they exist in skills collection
    if (createUserDto.skills && createUserDto.skills.length > 0) {
      await Promise.all(
        createUserDto.skills.map(skill => this.skillsService.findOrCreate(skill))
      );
    }

    const user = new this.userModel({
      ...createUserDto,
      skills: createUserDto.skills || [],
      languages: createUserDto.languages || [],
      passions: createUserDto.passions || [],
    });

    const savedUser = await user.save();

    // Increment user count for each skill
    if (createUserDto.skills && createUserDto.skills.length > 0) {
      await Promise.all(
        createUserDto.skills.map(skill => this.skillsService.incrementUserCount(skill))
      );
    }

    return savedUser;
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);

    // Check if email is being changed and if it's already taken
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userModel.findOne({ email: updateUserDto.email });
      if (existingUser) throw new ConflictException('Email already used');
    }

    // Handle skill changes
    if (updateUserDto.skills) {
      const oldSkills = user.skills || [];
      const newSkills = updateUserDto.skills;

      // Find skills to add and remove
      const skillsToAdd = newSkills.filter(skill => !oldSkills.includes(skill));
      const skillsToRemove = oldSkills.filter(skill => !newSkills.includes(skill));

      // Process new skills
      if (skillsToAdd.length > 0) {
        await Promise.all(
          skillsToAdd.map(skill => this.skillsService.findOrCreate(skill))
        );
        await Promise.all(
          skillsToAdd.map(skill => this.skillsService.incrementUserCount(skill))
        );
      }

      // Decrement count for removed skills
      if (skillsToRemove.length > 0) {
        await Promise.all(
          skillsToRemove.map(skill => this.skillsService.decrementUserCount(skill))
        );
      }
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();

    if (!updatedUser) throw new NotFoundException(`User with ID ${id} not found`);
    return updatedUser;
  }

  async delete(id: string): Promise<{ message: string }> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);

    // Decrement skill counts for user's skills
    if (user.skills && user.skills.length > 0) {
      await Promise.all(
        user.skills.map(skill => this.skillsService.decrementUserCount(skill))
      );
    }

    await this.userModel.findByIdAndDelete(id).exec();
    return { message: 'User deleted successfully' };
  }

  async search(query: { skills?: string[]; location?: string; available?: boolean; lookingForWork?: boolean }): Promise<User[]> {
    const filter: any = {};
    if (query.skills?.length) filter.skills = { $in: query.skills };
    if (query.location) filter.location = new RegExp(query.location, 'i');
    if (query.available !== undefined) filter.available = query.available;
    if (query.lookingForWork !== undefined) filter.lookingForWork = query.lookingForWork;

    return this.userModel.find(filter).exec();
  }

  async count(): Promise<number> {
    return this.userModel.countDocuments().exec();
  }

  async getStats() {
    const totalUsers = await this.userModel.countDocuments();
    const verifiedUsers = await this.userModel.countDocuments({ verified: true });
    const availableUsers = await this.userModel.countDocuments({ available: true });
    const lookingForWork = await this.userModel.countDocuments({ lookingForWork: true });

    return { totalUsers, verifiedUsers, availableUsers, lookingForWork };
  }
  // Add this method to your existing UserService

async findByEmail(email: string): Promise<User> {
  const user = await this.userModel.findOne({ email }).exec();
  
  if (!user) {
    throw new NotFoundException('User not found');
  }
  
  return user;
}
}