import React, { useState, useRef } from 'react';
import { Image, Video, MapPin, Hash, Send } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

const PostComposer = ({ onPost, isExpanded = false, onToggleExpanded }) => {
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const fileInputRef = useRef(null);

  const availableTags = [
    'Gaza', 'WestBank', 'Jerusalem', 'Ramallah', 'Hebron',
    'Healthcare', 'Education', 'Community', 'Rebuilding', 'Hope'
  ];

  const handleContentChange = (e) => {
    setContent(e.target.value);
  };

  const handleTagToggle = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleMediaSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setMediaPreview({
          url: e.target.result,
          type: file.type.startsWith('video/') ? 'video' : 'image'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = () => {
    if (!content.trim() && !mediaFile) return;

    const newPost = {
      content: content.trim(),
      tags: selectedTags,
      media: mediaPreview,
      timestamp: new Date().toISOString()
    };

    onPost?.(newPost);
    
    // Reset form
    setContent('');
    setSelectedTags([]);
    setMediaFile(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800">
      <div className="p-6">
        {/* User Avatar and Input */}
        <div className="flex space-x-4">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
              U
            </div>
          </div>
          
          <div className="flex-1 space-y-4">
            <Textarea
              placeholder="What's happening in Palestine today?"
              value={content}
              onChange={handleContentChange}
              className="min-h-[100px] border-none resize-none focus:ring-0 text-lg placeholder:text-gray-500 bg-transparent"
              onFocus={onToggleExpanded}
            />

            {/* Media Preview */}
            {mediaPreview && (
              <div className="relative rounded-lg overflow-hidden border border-green-100 dark:border-gray-800">
                {mediaPreview.type === 'video' ? (
                  <video src={mediaPreview.url} controls className="w-full max-h-64 object-cover" />
                ) : (
                  <img src={mediaPreview.url} alt="Media preview" className="w-full max-h-64 object-cover" />
                )}
                <button
                  onClick={removeMedia}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70 transition-colors"
                >
                  ×
                </button>
              </div>
            )}

            {/* Expanded Options */}
            {isExpanded && (
              <div className="space-y-4">
                {/* Tags Selection */}
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <Hash size={16} className="text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add tags:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? "default" : "secondary"}
                        className={`cursor-pointer transition-colors ${
                          selectedTags.includes(tag)
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30'
                        }`}
                        onClick={() => handleTagToggle(tag)}
                      >
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Media and Post Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-green-100 dark:border-gray-800">
              <div className="flex items-center space-x-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaSelect}
                  className="hidden"
                />
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  <Image size={18} />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  <Video size={18} />
                </Button>
              </div>

              <Button
                onClick={handlePost}
                disabled={!content.trim() && !mediaFile}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={16} className="mr-2" />
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PostComposer;