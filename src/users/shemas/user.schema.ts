import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop()
  title?: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  location: string;

  @Prop()
  bio?: string;

  @Prop()
  phone?: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ type: [String], default: [] })
  languages: string[];

  @Prop({ type: [String], default: [] })
  passions: string[];

  @Prop({ 
    type: [{
      title: String,
      description: String,
      technologies: [String],
      role: String
    }], 
    default: [] 
  })
  projects?: {
    title: string;
    description: string;
    technologies: string[];
    role: string;
  }[];

  @Prop({ default: 0 })
  projectCount?: number;

  @Prop({ default: 0 })
  collaborationCount?: number;

  @Prop({ default: true })
  available: boolean;

  @Prop({ default: false })
  verified: boolean;

  @Prop({ default: false })
  lookingForWork: boolean;

  @Prop({ default: false })
hasProfile: boolean;

}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ name: 'text', bio: 'text' });
UserSchema.index({ skills: 1 });
UserSchema.index({ location: 1 });