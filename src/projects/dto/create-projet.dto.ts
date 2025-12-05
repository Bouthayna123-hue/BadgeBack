import { IsString, IsArray, IsNumber, IsEnum, IsOptional, IsMongoId, Min, Max } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsArray()
  @IsString({ each: true })
  skills: string[];

  @IsString()
  @IsOptional()
  location?: string;

  @IsEnum(['active', 'completed', 'planning'])
  @IsOptional()
  status?: string;

  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  collaboratorsNeeded?: number;
}

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];

  @IsString()
  @IsOptional()
  location?: string;

  @IsEnum(['active', 'completed', 'planning'])
  @IsOptional()
  status?: string;

  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  collaboratorsNeeded?: number;
}

export class ExpressInterestDto {
  @IsMongoId()
  userId: string;

  @IsMongoId()
  projectId: string;
}