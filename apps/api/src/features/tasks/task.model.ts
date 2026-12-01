import { Schema, model } from 'mongoose'

const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'medium',
    },
    assignee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    list: {
      type: Schema.Types.ObjectId,
      ref: 'TaskList',
      default: null,
      index: true,
    },
    rank: {
      type: String,
      required: true,
    },
    epic: {
      type: Schema.Types.ObjectId,
      ref: 'Epic',
      default: null,
    },
    sprint: {
      type: Schema.Types.ObjectId,
      ref: 'Sprint',
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, __v, ...task } = ret

        return { id: String(_id), ...task }
      },
    },
  },
)

export const TaskModel = model('Task', taskSchema)
