import { createSlice, current } from "@reduxjs/toolkit";
const selectedblogslice = createSlice({
  name: "selectedblogslice",
  initialState: JSON.parse(localStorage.getItem("selectedblog")) || {},
  reducers: {
    addselectedblog(state, action) {
      localStorage.setItem("selectedblog", JSON.stringify(action.payload));
      return action.payload;
    },
    removeselectedblog(state, action) {
      localStorage.removeItem("selectedblog");
      return {};
    },
    chnagelikes(state, action) {
      const userid = action.payload.toString();

      const alreadyLiked = state.likes.some(
        (user) => user._id.toString() === userid,
      );

      if (alreadyLiked) {
        state.likes = state.likes.filter(
          (user) => user._id.toString() !== userid,
        );
      } else {
        state.likes.push({ _id: userid });
      }
    },

    changecomments(state, action) {
      state.comments = [...state.comments, action.payload];
    },

    setcommentlikes(state, action) {
      let { commentid, userid } = action.payload;

      function findcomment(comments) {
        for (const comment of comments) {
          if (comment._id == commentid) {
            if (comment.likes.includes(userid)) {
              comment.likes = comment.likes.filter((id) => id != userid);
            } else {
              comment.likes.push(userid);
            }

            return true;
          }

          if (comment.replies.length > 0) {
            let found = findcomment(comment.replies);

            if (found) {
              return true;
            }
          }
        }

        return false;
      }

      findcomment(state.comments);
    },

    changereplies(state, action) {
      let newReply = action.payload;

      function findparentcomment(comments) {
        let parentComment;

        for (const comment of comments) {
          if (comment._id == newReply.parentcommentid) {
            parentComment = {
              ...comment,
              replies: [...comment.replies, newReply],
            };
            break;
          }

          // for nested replies

          if (comment.replies.length > 0) {
            parentComment = findparentcomment(comment.replies);

            if (parentComment) {
              parentComment = {
                ...comment,
                replies: comment.replies.map((reply) =>
                  reply._id == parentComment._id ? parentComment : reply,
                ),
              };
              break;
            }
          }
        }

        return parentComment; //top level comment return kr rha hu dost
      }

      let parentComment = findparentcomment(state.comments);

      state.comments = state.comments.map((comment) =>
        comment._id == parentComment._id ? parentComment : comment,
      );
    },
    setcommentupdates(state, action) {
      function findcomment(comments) {
        let parentcomment;

        for (let comment of comments) {
          if (comment._id == action.payload._id) {
            parentcomment = {
              ...comment,
              commenttext: action.payload.commenttext,
            };
          }

          if (comment.replies && comment.replies.length > 0) {
            let updatedreply = findcomment(comment.replies);

            if (updatedreply) {
              parentcomment = {
                ...comment,
                replies: comment.replies.map((reply) =>
                  reply._id == updatedreply._id ? updatedreply : reply,
                ),
              };
            }
          }

          if (parentcomment) {
            return parentcomment;
          }
        }
      }
      let parentcomment = findcomment(state.comments);
      if (parentcomment) {
        state.comments = state.comments.map((comment) =>
          comment._id == parentcomment._id ? parentcomment : comment,
        );
      }
    },

    setcommentdelete(state, action) {
      function findcomment(comments) {
        return comments
          .filter((comment) => comment._id != action.payload)
          .map((comment) => {
            if (comment.replies && comment.replies.length > 0) {
              comment.replies = findcomment(comment.replies);
            }
            return comment;
          });
      }

      state.comments = findcomment(state.comments);
    },
  },
});
export const {
  addselectedblog,
  removeselectedblog,
  chnagelikes,
  changecomments,
  setcommentlikes,
  changereplies,
  setcommentupdates,
  setcommentdelete,
} = selectedblogslice.actions;
export default selectedblogslice.reducer;
