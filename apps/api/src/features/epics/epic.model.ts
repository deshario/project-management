import { Schema, model } from 'mongoose'

const epicSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, __v, ...epic } = ret

        return { id: String(_id), ...epic }
      },
    },
  },
)

export const EpicModel = model('Epic', epicSchema)
