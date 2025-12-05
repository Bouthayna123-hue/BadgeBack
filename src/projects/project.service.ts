import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument } from './schemas/projects.schemas';
import { CreateProjectDto, UpdateProjectDto } from './dto/create-projet.dto';

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
  ) {}

  async create(createProjectDto: CreateProjectDto, userId: string): Promise<ProjectDocument> {
    const createdProject = new this.projectModel({
      ...createProjectDto,
      owner: new Types.ObjectId(userId),
      collaborators: [],
      interestedUsers: [],
    });
    return createdProject.save();
  }

  async findAll(filters?: { skills?: string[]; status?: string }): Promise<ProjectDocument[]> {
    const query: any = { isActive: true };
    
    if (filters?.skills && filters.skills.length > 0) {
      query.skills = { $in: filters.skills };
    }
    
    if (filters?.status) {
      query.status = filters.status;
    }
    
    return this.projectModel
      .find(query)
      .populate('owner', 'name email location')
      .populate('collaborators', 'name email')
      .populate('interestedUsers', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ProjectDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid project ID');
    }
    
    const project = await this.projectModel
      .findById(id)
      .populate('owner', 'name email location')
      .populate('collaborators', 'name email')
      .populate('interestedUsers', 'name email')
      .exec();
      
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    return project;
  }

  async findByOwner(userId: string): Promise<ProjectDocument[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }
    
    return this.projectModel
      .find({ owner: new Types.ObjectId(userId), isActive: true })
      .populate('collaborators', 'name email')
      .populate('interestedUsers', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(id: string, updateProjectDto: UpdateProjectDto, userId: string): Promise<ProjectDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid project ID');
    }
    
    const project = await this.projectModel.findById(id);
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    if (project.owner.toString() !== userId) {
      throw new BadRequestException('You can only update your own projects');
    }
    
    const updatedProject = await this.projectModel
      .findByIdAndUpdate(id, updateProjectDto, { new: true })
      .populate('owner', 'name email location')
      .populate('collaborators', 'name email')
      .exec();
    
    if (!updatedProject) {
      throw new NotFoundException('Failed to update project');
    }
      
    return updatedProject;
  }

  async delete(id: string, userId: string): Promise<{ message: string }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid project ID');
    }
    
    const project = await this.projectModel.findById(id);
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    if (project.owner.toString() !== userId) {
      throw new BadRequestException('You can only delete your own projects');
    }
    
    await this.projectModel.findByIdAndUpdate(id, { isActive: false });
    
    return { message: 'Project deleted successfully' };
  }

  async expressInterest(projectId: string, userId: string): Promise<ProjectDocument> {
    if (!Types.ObjectId.isValid(projectId)) {
      throw new BadRequestException('Invalid project ID');
    }
    
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }
    
    const project = await this.projectModel.findById(projectId);
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    const userObjectId = new Types.ObjectId(userId);
    
    if (project.owner.toString() === userId) {
      throw new BadRequestException('You cannot express interest in your own project');
    }
    
    if (project.interestedUsers.some(id => id.toString() === userId)) {
      throw new BadRequestException('You have already expressed interest in this project');
    }
    
    if (project.collaborators.some(id => id.toString() === userId)) {
      throw new BadRequestException('You are already a collaborator on this project');
    }
    
    project.interestedUsers.push(userObjectId);
    await project.save();
    
    const updatedProject = await this.projectModel
      .findById(projectId)
      .populate('owner', 'name email')
      .populate('interestedUsers', 'name email')
      .exec();
    
    if (!updatedProject) {
      throw new NotFoundException('Failed to update project');
    }
    
    return updatedProject;
  }

  async addCollaborator(projectId: string, userId: string, ownerId: string): Promise<ProjectDocument> {
    if (!Types.ObjectId.isValid(projectId)) {
      throw new BadRequestException('Invalid project ID');
    }
    
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }
    
    if (!Types.ObjectId.isValid(ownerId)) {
      throw new BadRequestException('Invalid owner ID');
    }
    
    const project = await this.projectModel.findById(projectId);
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    if (project.owner.toString() !== ownerId) {
      throw new BadRequestException('Only the project owner can add collaborators');
    }
    
    if (project.collaborators.length >= project.collaboratorsNeeded) {
      throw new BadRequestException('Project already has maximum collaborators');
    }
    
    const userObjectId = new Types.ObjectId(userId);
    
    if (!project.interestedUsers.some(id => id.toString() === userId)) {
      throw new BadRequestException('User must express interest first');
    }
    
    project.collaborators.push(userObjectId);
    project.interestedUsers = project.interestedUsers.filter(id => id.toString() !== userId);
    
    await project.save();
    
    const updatedProject = await this.projectModel
      .findById(projectId)
      .populate('owner', 'name email')
      .populate('collaborators', 'name email')
      .populate('interestedUsers', 'name email')
      .exec();
    
    if (!updatedProject) {
      throw new NotFoundException('Failed to update project');
    }
    
    return updatedProject;
  }
}