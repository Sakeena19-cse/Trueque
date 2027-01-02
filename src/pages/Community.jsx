import React, { useState } from "react";

function Community() {
  const [posts, setPosts] = useState([]);
  const [postText, setPostText] = useState("");
  const [commentText, setCommentText] = useState({});

  const username =
    localStorage.getItem("truequeRegisteredUsername") || "Student";

  const handlePost = (e) => {
    e.preventDefault();

    const content = postText.trim();
    if (!content) return;

    const newPost = {
      id: Date.now(),
      username,
      content,
      date: new Date().toLocaleString(),
      comments: [],
    };

    setPosts((previous) => [newPost, ...previous]);
    setPostText("");
  };

  const handleComment = (postId) => {
    const text = commentText[postId]?.trim();
    if (!text) return;

    const newComment = {
      id: Date.now(),
      username,
      text,
    };

    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, newComment] }
          : post
      )
    );

    setCommentText((previous) => ({
      ...previous,
      [postId]: "",
    }));
  };

  return (
    <div className="community-page">
      <section className="community-hero">
        <p className="section-label">TRUEQUE COMMUNITY</p>
        <h1>Community</h1>
        <p>Connect, share ideas and learn together.</p>
      </section>

      <section className="community-content">
        <div className="community-create-post">
          <h2>Share Your Thoughts</h2>

          <form onSubmit={handlePost}>
            <textarea
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="What would you like to share?"
              rows={4}
            />

            <button type="submit" disabled={!postText.trim()}>
              Share Post
            </button>
          </form>
        </div>

        <div className="community-posts">
          <h2>Community Posts</h2>

          {posts.length === 0 ? (
            <p>No posts yet. Be the first to share something!</p>
          ) : (
            posts.map((post) => (
              <article className="community-post-card" key={post.id}>
                <div className="community-post-header">
                  <h3>{post.username}</h3>
                  <small>{post.date}</small>
                </div>

                <p className="community-post-text">{post.content}</p>

                <div className="community-comments">
                  <h4>Comments ({post.comments.length})</h4>

                  {post.comments.length > 0 ? (
                    post.comments.map((comment) => (
                      <div
                        className="community-comment"
                        key={comment.id}
                      >
                        <strong>{comment.username}</strong>
                        <p>{comment.text}</p>
                      </div>
                    ))
                  ) : (
                    <p>No comments yet.</p>
                  )}

                  <div className="community-comment-form">
                    <input
                      type="text"
                      value={commentText[post.id] || ""}
                      onChange={(e) =>
                        setCommentText((previous) => ({
                          ...previous,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a comment..."
                    />

                    <button
                      type="button"
                      onClick={() => handleComment(post.id)}
                      disabled={!commentText[post.id]?.trim()}
                    >
                      Comment
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Community;