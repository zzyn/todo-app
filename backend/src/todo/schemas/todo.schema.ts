import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TodoDocument = Todo & Document;

export enum TodoStatus {
  NOT_STARTED = 'Not Started',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

@Schema({ timestamps: true })
export class Todo extends Document {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ required: true })
  dueDate: Date;

  @Prop({ default: TodoStatus.NOT_STARTED, enum: TodoStatus })
  status: TodoStatus;

  @Prop({ default: Priority.MEDIUM, enum: Priority })
  priority: Priority;

  @Prop([String])
  tags: string[];

  @Prop({ required: true })
  userId: string; // The user who owns this todo
}

export const TodoSchema = SchemaFactory.createForClass(Todo);
