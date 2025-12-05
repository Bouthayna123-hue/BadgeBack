import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/create-projet.dto';
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @Body('userId') userId: string,
  ) {
    return this.projectService.create(createProjectDto, userId);
  }

  @Get()
  async findAll(@Query('skills') skills?: string, @Query('status') status?: string) {
    const filters: any = {};
    
    if (skills) {
      filters.skills = skills.split(',');
    }
    
    if (status) {
      filters.status = status;
    }
    
    return this.projectService.findAll(filters);
  }

  @Get('owner/:userId')
  async findByOwner(@Param('userId') userId: string) {
    return this.projectService.findByOwner(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.projectService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Body('userId') userId: string,
  ) {
    return this.projectService.update(id, updateProjectDto, userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string, @Body('userId') userId: string) {
    return this.projectService.delete(id, userId);
  }

  @Post(':id/interest')
  async expressInterest(
    @Param('id') projectId: string,
    @Body('userId') userId: string,
  ) {
    return this.projectService.expressInterest(projectId, userId);
  }

  @Post(':id/collaborators')
  async addCollaborator(
    @Param('id') projectId: string,
    @Body('userId') userId: string,
    @Body('ownerId') ownerId: string,
  ) {
    return this.projectService.addCollaborator(projectId, userId, ownerId);
  }
}