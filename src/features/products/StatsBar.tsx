"use client";

import { useState, useEffect } from "react";

interface StatsBarProps {
  initialViewCount: number;
  initialFeedbackCount: number;
  initialCommentCount: number;
  avgRating: number | null;
}

export function StatsBar({
  initialViewCount,
  initialFeedbackCount,
  initialCommentCount,
  avgRating,
}: StatsBarProps) {
  const [viewCount, setViewCount] = useState(initialViewCount);
  const [feedbackCount, setFeedbackCount] = useState(initialFeedbackCount);
  const [commentCount, setCommentCount] = useState(initialCommentCount);

  useEffect(() => {
    setViewCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const onFeedback = () => setFeedbackCount((c) => c + 1);
    const onComment = () => setCommentCount((c) => c + 1);
    window.addEventListener("product:feedback", onFeedback);
    window.addEventListener("product:comment", onComment);
    return () => {
      window.removeEventListener("product:feedback", onFeedback);
      window.removeEventListener("product:comment", onComment);
    };
  }, []);

  return (
    <div className="flex flex-wrap gap-6 mb-8 py-4 border-y border-ash">
      <div className="text-center">
        <div className="text-lg font-extrabold text-pitch">{viewCount}</div>
        <div className="text-xs text-charcoal/90">Views</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-extrabold text-pitch">{feedbackCount}</div>
        <div className="text-xs text-charcoal/90">Feedback</div>
      </div>
      <div className="text-center">
        <div className="text-lg font-extrabold text-pitch">{commentCount}</div>
        <div className="text-xs text-charcoal/90">Comments</div>
      </div>
      {typeof avgRating === "number" && (
        <div className="text-center">
          <div className="text-lg font-extrabold text-pitch">
            ★ {avgRating.toFixed(1)}
          </div>
          <div className="text-xs text-charcoal/90">Rating</div>
        </div>
      )}
    </div>
  );
}
