"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useAppSelector } from "../store/hooks";

interface User {
  user_id: number;
  email: string;
  student_id: string;
  firstname: string;
  lastname: string;
  profile_pic_url: string | null;
  score: number;
}

const Leaderboard: React.FC<{ onContinue?: () => void }> = ({ onContinue }) => {
  const { email } = useAppSelector((state) => state.user);
  const [topUsers, setTopUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRank, setCurrentRank] = useState<number | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/users");
        if (response.ok) {
          const users: User[] = await response.json();
          // Sort by score descending
          const sorted = users.sort((a, b) => b.score - a.score);
          setTopUsers(sorted.slice(0, 10));
          // Find current user and rank
          const userIdx = sorted.findIndex((u) => u.email === email);
          if (userIdx !== -1) {
            setCurrentUser(sorted[userIdx]);
            setCurrentRank(userIdx + 1);
          } else {
            setCurrentUser(null);
            setCurrentRank(null);
          }
        }
      } catch {
        // handle error
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [email]);

  const getRankColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-400"; // Gold
    if (rank === 2) return "bg-gray-400"; // Silver
    if (rank === 3) return "bg-orange-400"; // Bronze
    return "bg-blue-400"; // Default for ranks 4-11
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#EABBA7] p-4">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 w-full max-w-md">
        <h2 className="text-teal-600 font-bold text-2xl mb-4 text-center font-['Noto_Sans_Thai']">
          Overall Score
        </h2>
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600 mx-auto"></div>
              <p className="text-xs text-gray-600 mt-1 font-['Noto_Sans_Thai']">
                กำลังโหลดข้อมูล...
              </p>
            </div>
          ) : (
            <>
              {topUsers.map((user, idx) => {
                const rank = idx + 1;
                const isCurrent = user.email === email;
                return (
                  <div
                    key={user.user_id}
                    className={`flex items-center gap-2 p-2 rounded ${
                      isCurrent
                        ? "bg-pink-100 border-2 border-pink-400"
                        : "hover:bg-white/20"
                    } transition-colors`}
                  >
                    <div
                      className={`w-6 h-6 ${getRankColor(
                        rank
                      )} rounded-full flex items-center justify-center font-bold text-white text-xs`}
                    >
                      {rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm font-['Noto_Sans_Thai']">
                        {user.score} คะแนน
                      </div>
                      <div className="text-xs text-gray-600 font-['Noto_Sans_Thai'] truncate">
                        {user.firstname} {user.lastname}
                      </div>
                    </div>
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-teal-400 bg-teal-100 flex-shrink-0">
                      {user.profile_pic_url ? (
                        <Image
                          src={user.profile_pic_url}
                          alt={`${user.firstname} profile`}
                          width={28}
                          height={28}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full bg-teal-400 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {/* Always show current user at 11th row if not in top 10 */}
              {currentUser && currentRank && currentRank > 10 && (
                <div className="flex items-center gap-2 p-2 rounded bg-pink-100 border-2 border-pink-400 mt-2">
                  <div
                    className={`w-6 h-6 ${getRankColor(
                      11
                    )} rounded-full flex items-center justify-center font-bold text-white text-xs`}
                  >
                    11
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm font-['Noto_Sans_Thai']">
                      {currentUser.score} คะแนน
                    </div>
                    <div className="text-xs text-gray-600 font-['Noto_Sans_Thai'] truncate">
                      {currentUser.firstname} {currentUser.lastname} (คุณ)
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full overflow-hidden border border-teal-400 bg-teal-100 flex-shrink-0">
                    {currentUser.profile_pic_url ? (
                      <Image
                        src={currentUser.profile_pic_url}
                        alt={`${currentUser.firstname} profile`}
                        width={28}
                        height={28}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-teal-400 flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <span className="ml-2 text-xs text-pink-600 font-bold font-['Noto_Sans_Thai']">
                    อันดับ {currentRank}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
        {onContinue && (
          <button
            className="mt-6 w-full bg-orange-400 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg text-base font-['Noto_Sans_Thai']"
            onClick={onContinue}
          >
            ดำเนินการต่อ
          </button>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
