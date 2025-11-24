import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { EmailFilters } from '../types/index.js';
import { useState } from 'react';

interface FilterConfigProps {
  filters: EmailFilters;
  onUpdate: (filters: EmailFilters) => void;
  onSave: () => Promise<void>;
  isLoading?: boolean;
}

export function FilterConfig({ filters, onUpdate, onSave, isLoading = false }: FilterConfigProps) {
  const [subjectPattern, setSubjectPattern] = useState('');
  const [senderPattern, setSenderPattern] = useState('');
  const [keywordPattern, setKeywordPattern] = useState('');

  const addSubject = () => {
    if (subjectPattern.trim()) {
      onUpdate({
        ...filters,
        subjects: [...filters.subjects, subjectPattern.trim().toLowerCase()],
      });
      setSubjectPattern('');
    }
  };

  const removeSubject = (index: number) => {
    onUpdate({
      ...filters,
      subjects: filters.subjects.filter((_, i) => i !== index),
    });
  };

  const addSender = () => {
    if (senderPattern.trim()) {
      onUpdate({
        ...filters,
        senders: [...filters.senders, senderPattern.trim().toLowerCase()],
      });
      setSenderPattern('');
    }
  };

  const removeSender = (index: number) => {
    onUpdate({
      ...filters,
      senders: filters.senders.filter((_, i) => i !== index),
    });
  };

  const addKeyword = () => {
    if (keywordPattern.trim()) {
      onUpdate({
        ...filters,
        keywords: [...filters.keywords, keywordPattern.trim().toLowerCase()],
      });
      setKeywordPattern('');
    }
  };

  const removeKeyword = (index: number) => {
    onUpdate({
      ...filters,
      keywords: filters.keywords.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Email Processing Rules</CardTitle>
          <CardDescription>
            Configure filters to determine which emails are processed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Subject Patterns (match ANY)</Label>
            <div className="flex gap-2">
              <Input
                value={subjectPattern}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubjectPattern(e.target.value)}
                placeholder="e.g., statement, invoice"
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubject();
                  }
                }}
              />
              <Button type="button" onClick={addSubject} variant="outline">
                Add
              </Button>
            </div>
            {filters.subjects.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {filters.subjects.map((pattern, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-secondary rounded text-sm"
                  >
                    {pattern}
                    <button
                      type="button"
                      onClick={() => removeSubject(index)}
                      className="hover:text-destructive"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>From Addresses (match ANY)</Label>
            <div className="flex gap-2">
              <Input
                value={senderPattern}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSenderPattern(e.target.value)}
                placeholder="e.g., accounts@supplier.com or *@vendor.co.nz"
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSender();
                  }
                }}
              />
              <Button type="button" onClick={addSender} variant="outline">
                Add
              </Button>
            </div>
            {filters.senders.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {filters.senders.map((pattern, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-secondary rounded text-sm"
                  >
                    {pattern}
                    <button
                      type="button"
                      onClick={() => removeSender(index)}
                      className="hover:text-destructive"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Content Keywords (optional)</Label>
            <div className="flex gap-2">
              <Input
                value={keywordPattern}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setKeywordPattern(e.target.value)}
                placeholder="e.g., account summary, balance owing"
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addKeyword();
                  }
                }}
              />
              <Button type="button" onClick={addKeyword} variant="outline">
                Add
              </Button>
            </div>
            {filters.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {filters.keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-secondary rounded text-sm"
                  >
                    {keyword}
                    <button
                      type="button"
                      onClick={() => removeKeyword(index)}
                      className="hover:text-destructive"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Label>Attachment Requirements</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="require-pdf"
                  checked={filters.requirePdf}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, requirePdf: checked === true })
                  }
                />
                <Label htmlFor="require-pdf" className="font-normal">
                  Must have PDF attachment
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="require-excel"
                  checked={filters.requireExcel}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, requireExcel: checked === true })
                  }
                />
                <Label htmlFor="require-excel" className="font-normal">
                  Must have Excel attachment
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="require-csv"
                  checked={filters.requireCsv}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, requireCsv: checked === true })
                  }
                />
                <Label htmlFor="require-csv" className="font-normal">
                  Must have CSV attachment
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="allow-no-attachments"
                  checked={filters.allowNoAttachments}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, allowNoAttachments: checked === true })
                  }
                />
                <Label htmlFor="allow-no-attachments" className="font-normal">
                  Accept emails with no attachments
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Label>Advanced Options</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="process-unread-only"
                  checked={filters.processUnreadOnly}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, processUnreadOnly: checked === true })
                  }
                />
                <Label htmlFor="process-unread-only" className="font-normal">
                  Process only unread emails
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="mark-as-read"
                  checked={filters.markAsRead}
                  onCheckedChange={(checked: boolean) =>
                    onUpdate({ ...filters, markAsRead: checked === true })
                  }
                />
                <Label htmlFor="mark-as-read" className="font-normal">
                  Mark as read after processing
                </Label>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={() => void onSave()} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Rules'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

