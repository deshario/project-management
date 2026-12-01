import { Schema, model } from 'mongoose'

const commentSchema = new Schema(
  {
    body: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    task: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, __v, ...comment } = ret

        return { id: String(_id), ...comment }
      },
    },
  },
)

export const CommentModel = model('Comment', commentSchema)
