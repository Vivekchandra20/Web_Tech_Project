import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  addPropertyComment,
  deletePropertyComment,
  editPropertyComment,
  fetchPropertyById,
  getImageUrl
} from "../services/api";
import { useAuth } from "../hooks/useAuth";

const formatPrice = (value) => new Intl.NumberFormat("en-IN").format(value);

const PropertyDetailsPage = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [property, setProperty] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [commentActionId, setCommentActionId] = useState(null);

  useEffect(() => {
    let mounted = true;
    setStatus("loading");
    setError("");

    fetchPropertyById(id)
      .then((data) => {
        if (mounted) {
          setProperty(data);
          setStatus("done");
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || "Failed to load property details.");
          setStatus("error");
        }
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const imageUrl = useMemo(() => getImageUrl(property?.images?.[0]), [property]);

  const handleAddComment = async (event) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text || !token) {
      return;
    }

    setSubmittingComment(true);
    setError("");

    try {
      const updatedProperty = await addPropertyComment(id, text, token);
      setProperty(updatedProperty);
      setCommentText("");
    } catch (err) {
      setError(err.message || "Unable to add comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const getCommentUserId = (comment) => {
    if (!comment?.user) {
      return "";
    }
    if (typeof comment.user === "string") {
      return comment.user;
    }
    return comment.user._id || comment.user.id || "";
  };

  const handleStartEdit = (comment) => {
    setEditingCommentId(comment._id);
    setEditingText(comment.text);
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditingText("");
  };

  const handleSaveEdit = async (commentId) => {
    if (!token || !editingText.trim()) {
      return;
    }

    setCommentActionId(commentId);
    setError("");
    try {
      const updatedProperty = await editPropertyComment(id, commentId, editingText.trim(), token);
      setProperty(updatedProperty);
      handleCancelEdit();
    } catch (err) {
      setError(err.message || "Unable to edit comment.");
    } finally {
      setCommentActionId(null);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!token) {
      return;
    }

    setCommentActionId(commentId);
    setError("");
    try {
      const updatedProperty = await deletePropertyComment(id, commentId, token);
      setProperty(updatedProperty);
      if (editingCommentId === commentId) {
        handleCancelEdit();
      }
    } catch (err) {
      setError(err.message || "Unable to delete comment.");
    } finally {
      setCommentActionId(null);
    }
  };

  if (status === "loading") {
    return (
      <section className="page narrow">
        <div className="card">Loading property details...</div>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="page narrow">
        <div className="error-banner">{error || "Property not found."}</div>
      </section>
    );
  }

  return (
    <section className="page property-details-page">
      <article className="card property-details-card">
        <div className="property-details-media">
          {imageUrl ? (
            <img src={imageUrl} alt={property.title} />
          ) : (
            <div className="property-placeholder">No image</div>
          )}
        </div>

        <div className="property-details-content">
          <div className="property-meta">
            <span className="pill">{property.type}</span>
            {property.propertyType && <span className="pill">{property.propertyType}</span>}
          </div>
          <h1>{property.title}</h1>
          <p>{property.description}</p>
          <div className="property-footer">
            <div>
              <div className="price">₹{formatPrice(property.price)}</div>
              <div className="muted">{property.area} sqft</div>
            </div>
            <div className="muted">{property.address}</div>
          </div>
        </div>
      </article>

      <section className="card comments-card">
        <h2>Comments</h2>

        {user ? (
          <form className="comment-form" onSubmit={handleAddComment}>
            <textarea
              rows="3"
              placeholder="Write your comment..."
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              required
            />
            <button className="primary-button" type="submit" disabled={submittingComment}>
              {submittingComment ? "Posting..." : "Add Comment"}
            </button>
          </form>
        ) : (
          <p className="muted">Log in to add a comment.</p>
        )}

        {error && <div className="error-banner">{error}</div>}

        <div className="comments-list">
          {(property.comments || []).length === 0 && (
            <p className="muted">No comments yet. Be the first to comment.</p>
          )}
          {(property.comments || [])
            .slice()
            .reverse()
            .map((comment) => (
              <article className="comment-item" key={comment._id}>
                <div className="comment-meta">
                  <div>
                    <strong>{comment.user?.name || "User"}</strong>
                    <div className="muted">
                      {new Date(comment.createdAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                  {user && getCommentUserId(comment) === user.id && (
                    <div className="comment-actions">
                      {editingCommentId === comment._id ? (
                        <>
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => handleSaveEdit(comment._id)}
                            disabled={commentActionId === comment._id}
                          >
                            Save
                          </button>
                          <button
                            className="ghost-button"
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={commentActionId === comment._id}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => handleStartEdit(comment)}
                            disabled={commentActionId === comment._id}
                          >
                            Edit
                          </button>
                          <button
                            className="danger-button"
                            type="button"
                            onClick={() => handleDeleteComment(comment._id)}
                            disabled={commentActionId === comment._id}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {editingCommentId === comment._id ? (
                  <textarea
                    rows="3"
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                  />
                ) : (
                  <p>{comment.text}</p>
                )}
              </article>
            ))}
        </div>
      </section>
    </section>
  );
};

export default PropertyDetailsPage;
