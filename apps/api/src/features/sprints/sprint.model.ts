import { Schema, model } from 'mongoose'

const SPRINT_STATUSES = ['planning', 'active', 'completed'] as const

const sprintSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    status: {
      type: String,
      enum: SPRINT_STATUSES,
      default: 'planning',
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, __v, ...sprint } = ret

        return { id: String(_id), ...sprint }
      },
    },
  },
)

export const SprintModel = model('Sprint', sprintSchema)
