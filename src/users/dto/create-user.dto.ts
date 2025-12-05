import { IsEmail, IsNotEmpty, IsOptional, IsArray, IsString } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  location: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsArray()
  skills?: string[];

  @IsOptional()
  @IsArray()
  languages?: string[];

  @IsOptional()
  @IsArray()
  passions?: string[];

  @IsOptional()
  available?: boolean;

  @IsOptional()
  verified?: boolean;

  @IsOptional()
  lookingForWork?: boolean;
}
