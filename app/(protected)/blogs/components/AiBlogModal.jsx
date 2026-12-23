'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RiErrorWarningFill } from '@remixicon/react';
import { FileText, LightbulbIcon, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const showErrorToast = (message) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION, duration: 5000 },
  );
};

const AiBlogModal = ({ open, onOpenChange }) => {
  const router = useRouter();
  const [blogContext, setBlogContext] = useState('');
  const [contentLanguage, setContentLanguage] = useState('english');
  const [suggestedTopics, setSuggestedTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchTopics = async (regenerate = false) => {
    try {
      setIsLoadingTopics(true);
      setSelectedTopic(null);

      const { data } = await axiosInstance.post('/ai/generate-topics', {
        blogContext,
        contentLanguage,
        regenerate,
      });

      if (data?.success && Array.isArray(data?.topics) && data.topics.length > 0) {
        setSuggestedTopics(data.topics);
      } else {
        showErrorToast(data?.message || 'Failed to generate topics');
      }
    } catch (error) {
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          'Failed to generate topics',
      );
    } finally {
      setIsLoadingTopics(false);
    }
  };

  const handleGenerateBlog = async () => {
    if (!selectedTopic) {
      showErrorToast('Please select a topic first');
      return;
    }

    setIsGenerating(true);
    try {
      const { data: result } = await axiosInstance.post(
        '/ai/generate-full-blog',
        {
          selectedTopic,
          blogContext,
          contentLanguage,
        },
      );

      if (result?.success && result?.data) {
        sessionStorage.setItem('aiGeneratedBlog', JSON.stringify(result.data));
        sessionStorage.setItem('aiSelectedTopic', selectedTopic);
        sessionStorage.setItem('aiBlogContext', blogContext);
        onOpenChange(false);
        router.push('/blogs/aiadd');
      } else {
        showErrorToast(result?.message || 'Failed to generate blog content');
      }
    } catch (error) {
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          'Failed to generate blog content',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    if (isLoadingTopics || isGenerating) return;
    setBlogContext('');
    setContentLanguage('english');
    setSuggestedTopics([]);
    setSelectedTopic(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto p-0">
        <div className="p-6 pb-0">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Blog Generator
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 space-y-2">
                <Label htmlFor="ai-blog-context">Prompt / Blog Context</Label>
                <Textarea
                  id="ai-blog-context"
                  placeholder="Describe your topic, audience, or angle... e.g. Benefits of solar energy for small businesses in India"
                  value={blogContext}
                  onChange={(e) => setBlogContext(e.target.value)}
                  rows={3}
                  disabled={isLoadingTopics || isGenerating}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Prompt is optional — you can generate topics directly.
                </p>
              </div>
              {/* Content Language temporarily commented out (defaults to 'english')
              <div className="col-span-12 sm:col-span-4 space-y-2">
                <Label>Content Language</Label>
                <Select
                  value={contentLanguage}
                  onValueChange={setContentLanguage}
                  disabled={isLoadingTopics || isGenerating}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="hindi">Hindi</SelectItem>
                    <SelectItem value="marathi">Marathi</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Prompt is optional — you can generate topics directly.
                </p>
              </div>
              */}
            </div>

            <Button
              type="button"
              onClick={() => fetchTopics(false)}
              disabled={isLoadingTopics || isGenerating}
              variant="primary"
            >
              {isLoadingTopics ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  Suggesting Topics...
                </>
              ) : (
                <>
                  <LightbulbIcon className="h-4 w-4 mr-2" />
                  Suggest Topics
                </>
              )}
            </Button>

            {(suggestedTopics.length > 0 || isLoadingTopics) && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Suggested Topics
                  <Badge variant="secondary" className="text-xs">
                    Click a topic to select
                  </Badge>
                </h3>

                {isLoadingTopics ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div
                        key={i}
                        className="h-12 bg-muted animate-pulse rounded-lg"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {suggestedTopics.map((topic, index) => (
                      <Card
                        key={`${topic}-${index}`}
                        className={`p-3 cursor-pointer transition-all duration-200 hover:border-primary hover:bg-primary/5 ${
                          selectedTopic === topic
                            ? 'border-primary bg-primary/10 ring-1 ring-primary'
                            : 'border-border'
                        }`}
                        onClick={() => setSelectedTopic(topic)}
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-sm font-medium text-primary min-w-[24px]">
                            {index + 1}.
                          </span>
                          <p className="text-sm flex-1 leading-relaxed">
                            {topic}
                          </p>
                          {selectedTopic === topic && (
                            <Badge className="bg-primary text-white text-xs">
                              Selected
                            </Badge>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {suggestedTopics.length > 0 && !isLoadingTopics && (
            <div className="sticky bottom-0 bg-background border-t p-5 flex gap-3">
              <Button
                type="button"
                onClick={handleGenerateBlog}
                disabled={!selectedTopic || isGenerating}
                className="flex-1"
                variant="primary"
              >
                {isGenerating ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                    Generating Blog &amp; SEO...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Blog
                  </>
                )}
              </Button>
              <Button
                type="button"
                onClick={() => fetchTopics(true)}
                variant="outline"
                className="flex-1"
                disabled={isLoadingTopics || isGenerating}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerate
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AiBlogModal;
