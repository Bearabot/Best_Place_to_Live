import React, { useState } from 'react';
import { DiscussionEmbed, CommentCount } from 'disqus-react';
import { MessageSquare, Users, Sparkles, HelpCircle, ShieldCheck, Globe, MessageCircle } from 'lucide-react';
import { Neighbourhood } from '../types';

interface DiscussionForumProps {
  neighbourhood: Neighbourhood;
  language?: string;
}

export const DiscussionForum: React.FC<DiscussionForumProps> = ({
  neighbourhood,
  language = 'en',
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>(language);
  const [forumKey, setForumKey] = useState<number>(0);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://estatemetric.sg';
  const articleUrl = `${baseUrl}/estate/${neighbourhood.id}`;
  const articleId = `estate-${neighbourhood.id}`;
  const articleTitle = `${neighbourhood.name} Estate Discussion & Community Forum`;

  const disqusConfig = {
    url: articleUrl,
    identifier: articleId,
    title: articleTitle,
    language: selectedLanguage,
  };

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    setForumKey((prev) => prev + 1);
  };

  return (
    <div id={`discussion-forum-${neighbourhood.id}`} className="space-y-6">
      {/* Forum Header & Topic Banner */}
      <div className="bg-gradient-to-r from-blue-50/80 via-white to-slate-50 p-5 rounded-2xl border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-600 text-white rounded-lg inline-flex items-center justify-center shadow-xs">
              <MessageSquare className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
              {neighbourhood.name} Community Discussion
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
              <MessageCircle className="w-3 h-3 text-blue-600" />
              <CommentCount
                shortname="aiagentdemo"
                config={{
                  url: disqusConfig.url,
                  identifier: disqusConfig.identifier,
                  title: disqusConfig.title,
                }}
              >
                Comments
              </CommentCount>
            </span>
          </div>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            Connect with current residents, prospective buyers, and property enthusiasts. Share firsthand insights on estate amenities, noise levels, primary school registration experiences, and upcoming transport developments.
          </p>
        </div>

        {/* Language selector */}
        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Language:</span>
          <select
            value={selectedLanguage}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-2xs"
          >
            <option value="en">English (SG)</option>
            <option value="zh_TW">繁體中文 (Traditional Chinese)</option>
            <option value="zh">简体中文 (Simplified Chinese)</option>
            <option value="ms">Bahasa Melayu</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>
      </div>

      {/* Community Guidelines & Recommended Prompts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
          <Users className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-slate-900 mb-0.5">Living Experience</h4>
            <p className="text-slate-500 text-[11px]">
              Ask residents about morning MRT crowds, hawker centre gems, and estate maintenance.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
          <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-slate-900 mb-0.5">Schooling & Balloting</h4>
            <p className="text-slate-500 text-[11px]">
              Discuss Phase 2C balloting history within 1km and parent volunteering tips.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-slate-900 mb-0.5">Verified Moderation</h4>
            <p className="text-slate-500 text-[11px]">
              Powered by Disqus with spam protection and multi-platform social sign-in.
            </p>
          </div>
        </div>
      </div>

      {/* Embedded Disqus Forum */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs min-h-[400px]">
        <DiscussionEmbed
          key={forumKey}
          shortname="aiagentdemo"
          config={disqusConfig}
        />
      </div>
    </div>
  );
};
