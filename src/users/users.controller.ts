import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  // Static routes first
  @Get('stats')
  async getStats() {
    return this.usersService.getStats();
  }

  @Get('count')
  async count() {
    const count = await this.usersService.count();
    return { count };
  }

  @Get('search')
  async search(
    @Query('skills') skills?: string,
    @Query('location') location?: string,
    @Query('available') available?: string,
    @Query('lookingForWork') lookingForWork?: string,
  ) {
    const query: any = {};
    if (skills) query.skills = skills.split(',');
    if (location) query.location = location;
    if (available) query.available = available === 'true';
    if (lookingForWork) query.lookingForWork = lookingForWork === 'true';
    return this.usersService.search(query);
  }

  // Dynamic routes last
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
  // Add this method to your existing UserController

@Get('email/:email')
async findByEmail(@Param('email') email: string) {
  return this.usersService.findByEmail(email);
}
}