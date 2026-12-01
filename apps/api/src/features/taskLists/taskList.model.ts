import { Schema, model } from 'mongoose'

const taskListSchema = new Schema(
  {
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    rank: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, __v, ...taskList } = ret

        return { id: String(_id), ...taskList }
      },
    },
  },
)

export const TaskListModel = model('TaskList', taskListSchema)
