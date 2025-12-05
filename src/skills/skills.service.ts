import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Skill, SkillDocument } from './schemas/skill.schema';

@Injectable()
export class SkillsService {
  constructor(
    @InjectModel(Skill.name) private skillModel: Model<SkillDocument>,
  ) {}

  async findAll(): Promise<Skill[]> {
    return this.skillModel.find({ isActive: true }).sort({ userCount: -1 }).exec();
  }

  async findOrCreate(skillName: string): Promise<Skill> {
    const normalizedName = skillName.toLowerCase().trim();
    
    let skill = await this.skillModel.findOne({ name: normalizedName });
    
    if (!skill) {
      skill = new this.skillModel({ 
        name: normalizedName,
        userCount: 0 
      });
      await skill.save();
    }
    
    return skill;
  }

  async incrementUserCount(skillName: string): Promise<void> {
    const normalizedName = skillName.toLowerCase().trim();
    await this.skillModel.updateOne(
      { name: normalizedName },
      { $inc: { userCount: 1 } }
    );
  }

  async decrementUserCount(skillName: string): Promise<void> {
    const normalizedName = skillName.toLowerCase().trim();
    await this.skillModel.updateOne(
      { name: normalizedName },
      { $inc: { userCount: -1 } }
    );
  }

  async syncUserCounts(): Promise<void> {
    // This method can be used to recalculate all user counts if needed
    const skills = await this.skillModel.find();
    // You would need to import UsersService to count users per skill
    // This is just a placeholder for the structure
  }
}