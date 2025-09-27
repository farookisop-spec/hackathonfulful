import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Share, Send } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { postsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const PostDetailPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPostData();
  }, [postId]);

  const fetchPostData = async () => {
    try {
      const [postResponse, commentsResponse] = await Promise.all([
        postsAPI.getById(postId),
        postsAPI.getComments(postId)
      ]);
      
      const postData = postResponse.data;
      setPost(postData);
      setIsLiked(postData.likedBy?.includes(user?.id) || false);
      setLikeCount(postData.likes || 0);
      setComments(commentsResponse.data);
    } catch (error) {
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const response = await postsAPI.like(postId);
      setIsLiked(response.data.isLiked);
      setLikeCount(response.data.likes);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await postsAPI.addComment(postId, newComment);
      setNewComment('');
      // Refresh comments
      const commentsResponse = await postsAPI.getComments(postId);
      setComments(commentsResponse.data);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'A';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading post...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Card className="p-12 text-center border border-green-100 dark:border-gray-800">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Post not found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The post you're looking for doesn't exist or has been removed.
            </p>
            <Button 
              onClick={() => navigate('/feed')}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
            >
              Back to Feed
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate('/feed')}
          className="mb-6 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Feed
        </Button>

        <div className="space-y-6">
          {/* Main Post */}
          <Card className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800">
            <div className="p-8">
              {/* Author Info */}
              <div className="flex items-start space-x-4 mb-6">
                <div className="flex-shrink-0">
                  {post.author.avatar ? (
                    <img
                      src={post.author.avatar}
                      alt={post.author.displayName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-green-200 dark:border-green-700"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold">
                      {getInitials(post.author.displayName)}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                      {post.author.displayName}
                    </h3>
                    <span className="text-gray-500 dark:text-gray-400">
                      @{post.author.username}
                    </span>
                    {post.author.isAnonymous && (
                      <Badge variant="secondary" className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700">
                        Anonymous
                      </Badge>
                    )}
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">
                    {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>

              {/* Post Content */}
              <div className="mb-6">
                <p className="text-lg text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                  {post.content}
                </p>
              </div>

              {/* Media */}
              {post.media && (
                <div className="mb-6 rounded-lg overflow-hidden border border-green-100 dark:border-gray-800">
                  {post.media.type === 'image' ? (
                    <img
                      src={post.media.url}
                      alt="Post media"
                      className="w-full max-h-96 object-cover"
                    />
                  ) : post.media.type === 'video' ? (
                    <video
                      src={post.media.url}
                      controls
                      className="w-full max-h-96 object-cover"
                    />
                  ) : null}
                </div>
              )}

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2">
                  {post.tags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer"
                      onClick={() => navigate(`/tags/${tag}`)}
                    >
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Interaction Buttons */}
              <div className="flex items-center space-x-8 pt-6 border-t border-green-100 dark:border-gray-800">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 transition-colors ${
                    isLiked 
                      ? 'text-red-500 hover:text-red-600' 
                      : 'text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400'
                  }`}
                >
                  <Heart 
                    size={24} 
                    className={isLiked ? 'fill-current' : ''} 
                  />
                  <span className="font-medium">{likeCount}</span>
                </button>
                
                <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                  <MessageCircle size={24} />
                  <span className="font-medium">{comments.length}</span>
                </div>
                
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                >
                  <Share size={24} />
                  <span className="font-medium">{post.shares || 0}</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Add Comment */}
          <Card className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800">
            <div className="p-6">
              <div className="flex space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                    U
                  </div>
                </div>
                <div className="flex-1 space-y-4">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="border-green-200 dark:border-gray-600 focus:border-green-400 dark:focus:border-green-500"
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white disabled:opacity-50"
                    >
                      <Send size={16} className="mr-2" />
                      Comment
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Comments */}
          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map(comment => (
                <Card key={comment.id} className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800">
                  <div className="p-6">
                    <div className="flex space-x-4">
                      <div className="flex-shrink-0">
                        {comment.author.avatar ? (
                          <img
                            src={comment.author.avatar}
                            alt={comment.author.displayName}
                            className="w-10 h-10 rounded-full object-cover border-2 border-green-200 dark:border-green-700"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                            {getInitials(comment.author.displayName)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {comment.author.displayName}
                          </h4>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            @{comment.author.username}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-gray-900 dark:text-white leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-8 text-center border border-green-100 dark:border-gray-800">
                <MessageCircle size={48} className="mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No comments yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Be the first to share your thoughts on this post.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;