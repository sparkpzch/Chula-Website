"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Quiz Components
const Clip7 = dynamic(() => import("../quiz/clip7"));
const Clip8 = dynamic(() => import("../quiz/clip8"));
const Clip10 = dynamic(() => import("../quiz/clip10"));
const Clip11 = dynamic(() => import("../quiz/clip11"));
const Clip12 = dynamic(() => import("../quiz/clip12"));
const Clip13 = dynamic(() => import("../quiz/clip13"));
const Clip14 = dynamic(() => import("../quiz/clip14"));
const Clip15 = dynamic(() => import("../quiz/clip15"));
const Clip16 = dynamic(() => import("../quiz/clip16"));
const Clip17 = dynamic(() => import("../quiz/clip17"));
const Clip18 = dynamic(() => import("../quiz/clip18"));
const Clip19 = dynamic(() => import("../quiz/clip19"));
const Clip20 = dynamic(() => import("../quiz/clip20"));

// Game Clips
const ClipGame1_2 = dynamic(() => import("../quiz/clipgame1_2"));
const ClipGame1_6 = dynamic(() => import("../quiz/clipgame1_6"));
const ClipGame1_8 = dynamic(() => import("../quiz/clipgame1_8"));
const ClipGame1_9 = dynamic(() => import("../quiz/clipgame1_9"));
const ClipGame1_10 = dynamic(() => import("../quiz/clipgame1_10"));

// Teacher Clips
const ClipTeacher1 = dynamic(() => import("../quiz/clipteacher1"));
const ClipTeacher2 = dynamic(() => import("../quiz/clipteacher2"));
const ClipTeacher3 = dynamic(() => import("../quiz/clipteacher3"));
const ClipTeacher4 = dynamic(() => import("../quiz/clipteacher4"));
const ClipTeacher5 = dynamic(() => import("../quiz/clipteacher5"));
const ClipTeacher6 = dynamic(() => import("../quiz/clipteacher6"));
const ClipTeacher7 = dynamic(() => import("../quiz/clipteacher7"));
const ClipTeacher8 = dynamic(() => import("../quiz/clipteacher8"));

// Feedback 1 Components
const Feedback1_1 = dynamic(() => import("../quiz/feedback1_1"));
const Feedback1_2 = dynamic(() => import("../quiz/feedback1_2"));
const Feedback1_3 = dynamic(() => import("../quiz/feedback1_3"));
const Feedback1_4 = dynamic(() => import("../quiz/feedback1_4"));
const Feedback1_5 = dynamic(() => import("../quiz/feedback1_5"));
const Feedback1_6 = dynamic(() => import("../quiz/feedback1_6"));
const Feedback1_7 = dynamic(() => import("../quiz/feedback1_7"));
const Feedback1_8 = dynamic(() => import("../quiz/feedback1_8"));
const Feedback1_9 = dynamic(() => import("../quiz/feedback1_9"));

// Feedback 2 Components
const Feedback2_1_2 = dynamic(() => import("../quiz/feedback2_1_2"));
const Feedback2_1_3 = dynamic(() => import("../quiz/feedback2_1_3"));
const Feedback2_2 = dynamic(() => import("../quiz/feedback2_2"));
const Feedback2_3 = dynamic(() => import("../quiz/feedback2_3"));
const Feedback2_4 = dynamic(() => import("../quiz/feedback2_4"));
const Feedback2_5 = dynamic(() => import("../quiz/feedback2_5"));
const Feedback2_6 = dynamic(() => import("../quiz/feedback2_6"));
const Feedback2_7 = dynamic(() => import("../quiz/feedback2_7"));
const Feedback2_8 = dynamic(() => import("../quiz/feedback2_8"));

// Other Components
const PreQuestion2 = dynamic(() => import("../quiz/prequestion2"));

// Introduction Components
const Introduction = dynamic(() => import("../Introduction/introduction"));
const IntroductionAndGameStart = dynamic(() =>
  import("../Introduction/introductionandgamestart")
);
const IntroductionGame2 = dynamic(() =>
  import("../Introduction/introductiongame2")
);

// Component Questions
const Question = dynamic(() => import("../components/question"));
const QuestionGame2 = dynamic(() => import("../components/questiongame2"));
import VideoQuestion from "../components/videoquestion";
import Leaderboard from "../components/Leaderboard";

// Score Mapping
const Mapping = dynamic(() => import("../ScoreMapping/mapping"));

// Login
const Login = dynamic(() => import("../Login/login"));

// Component mapping object
const componentMap = {
  // Quiz Components
  clip7: Clip7,
  clip8: Clip8,
  clip10: Clip10,
  clip11: Clip11,
  clip12: Clip12,
  clip13: Clip13,
  clip14: Clip14,
  clip15: Clip15,
  clip16: Clip16,
  clip17: Clip17,
  clip18: Clip18,
  clip19: Clip19,
  clip20: Clip20,

  // Game Clips
  clipgame1_2: ClipGame1_2,
  clipgame1_6: ClipGame1_6,
  clipgame1_8: ClipGame1_8,
  clipgame1_9: ClipGame1_9,
  clipgame1_10: ClipGame1_10,

  // Teacher Clips
  clipteacher1: ClipTeacher1,
  clipteacher2: ClipTeacher2,
  clipteacher3: ClipTeacher3,
  clipteacher4: ClipTeacher4,
  clipteacher5: ClipTeacher5,
  clipteacher6: ClipTeacher6,
  clipteacher7: ClipTeacher7,
  clipteacher8: ClipTeacher8,

  // Feedback 1 Components
  feedback1_1: Feedback1_1,
  feedback1_2: Feedback1_2,
  feedback1_3: Feedback1_3,
  feedback1_4: Feedback1_4,
  feedback1_5: Feedback1_5,
  feedback1_6: Feedback1_6,
  feedback1_7: Feedback1_7,
  feedback1_8: Feedback1_8,
  feedback1_9: Feedback1_9,

  // Feedback 2 Components
  feedback2_1_2: Feedback2_1_2,
  feedback2_1_3: Feedback2_1_3,
  feedback2_2: Feedback2_2,
  feedback2_3: Feedback2_3,
  feedback2_4: Feedback2_4,
  feedback2_5: Feedback2_5,
  feedback2_6: Feedback2_6,
  feedback2_7: Feedback2_7,
  feedback2_8: Feedback2_8,

  // Other Components
  prequestion2: PreQuestion2,

  // Introduction Components
  introduction: Introduction,
  introductionandgamestart: IntroductionAndGameStart,
  introductiongame2: IntroductionGame2,

  // Question Components
  question: Question,
  questiongame2: QuestionGame2,
  videoquestion: (props: Record<string, unknown>) => (
    <VideoQuestion questionId={11} showScores={true} {...props} />
  ), // Always render with questionId=11

  // Score Mapping
  mapping: Mapping,

  // Login
  login: Login,
  leaderboard: Leaderboard,
};

type ComponentKey = keyof typeof componentMap;

const TestPage: React.FC = () => {
  const [
    selectedComponent,
    setSelectedComponent,
  ] = useState<ComponentKey | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  // Add state for question skipping
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(10);

  // Fetch total number of questions on mount
  useEffect(() => {
    if (selectedComponent === "question") {
      fetch("/api/questions")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setTotalQuestions(data.length);
            // Reset question number if out of range
            setQuestionNumber((prev) =>
              Math.min(Math.max(1, prev), data.length)
            );
          }
        });
    }
  }, [selectedComponent]);

  const handleComponentSelect = (componentName: ComponentKey) => {
    setSelectedComponent(componentName);
  };

  const handleBack = () => {
    setSelectedComponent(null);
  };

  const filteredComponents = Object.keys(componentMap).filter((componentName) =>
    componentName.toLowerCase().includes(searchTerm.toLowerCase())
  ) as ComponentKey[];

  // Group components by category
  const categorizedComponents = {
    Clips: filteredComponents.filter(
      (name) =>
        name.startsWith("clip") &&
        !name.includes("game") &&
        !name.includes("teacher")
    ),
    "Game Clips": filteredComponents.filter((name) =>
      name.includes("clipgame")
    ),
    "Teacher Clips": filteredComponents.filter((name) =>
      name.includes("clipteacher")
    ),
    "Feedback 1": filteredComponents.filter((name) =>
      name.startsWith("feedback1")
    ),
    "Feedback 2": filteredComponents.filter((name) =>
      name.startsWith("feedback2")
    ),
    Introduction: filteredComponents.filter((name) =>
      name.startsWith("introduction")
    ),
    Questions: filteredComponents.filter((name) => name.includes("question")),
    Other: filteredComponents.filter(
      (name) =>
        !name.startsWith("clip") &&
        !name.startsWith("feedback") &&
        !name.startsWith("introduction") &&
        !name.includes("question")
    ),
  };

  if (selectedComponent) {
    // Special handling for Question component to allow skipping
    if (selectedComponent === "question") {
      return (
        <div style={{ minHeight: "100vh" }}>
          <div
            style={{
              position: "fixed",
              top: "10px",
              left: "10px",
              zIndex: 1000,
              background: "rgba(0, 0, 0, 0.8)",
              color: "white",
              padding: "10px 20px",
              borderRadius: "5px",
              cursor: "pointer",
              border: "1px solid white",
            }}
            onClick={handleBack}
          >
            ← Back to Component List
          </div>
          <div
            style={{
              position: "fixed",
              top: "10px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 1000,
              background: "rgba(0, 0, 0, 0.8)",
              color: "white",
              padding: "10px 20px",
              borderRadius: "5px",
              border: "1px solid white",
            }}
          >
            Current: {selectedComponent}
          </div>
          {/* Skip to question UI */}
          <div
            style={{
              margin: "80px auto 20px",
              maxWidth: 400,
              textAlign: "center",
            }}
          >
            <label style={{ color: "#333", fontWeight: 500 }}>
              Go to question:
              <input
                type="number"
                min={1}
                max={totalQuestions}
                value={questionNumber}
                onChange={(e) =>
                  setQuestionNumber(
                    Math.max(
                      1,
                      Math.min(totalQuestions, Number(e.target.value))
                    )
                  )
                }
                style={{
                  marginLeft: 8,
                  width: 60,
                  padding: 4,
                  borderRadius: 4,
                  border: "1px solid #ccc",
                }}
              />
              <span style={{ marginLeft: 8, color: "#666" }}>
                (1 - {totalQuestions})
              </span>
            </label>
          </div>
          <Question
            questionNumber={questionNumber}
            totalQuestions={totalQuestions}
          />
        </div>
      );
    }
    const SelectedComponent = componentMap[selectedComponent];
    return (
      <div style={{ minHeight: "100vh" }}>
        <div
          style={{
            position: "fixed",
            top: "10px",
            left: "10px",
            zIndex: 1000,
            background: "rgba(0, 0, 0, 0.8)",
            color: "white",
            padding: "10px 20px",
            borderRadius: "5px",
            cursor: "pointer",
            border: "1px solid white",
          }}
          onClick={handleBack}
        >
          ← Back to Component List
        </div>
        <div
          style={{
            position: "fixed",
            top: "10px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1000,
            background: "rgba(0, 0, 0, 0.8)",
            color: "white",
            padding: "10px 20px",
            borderRadius: "5px",
            border: "1px solid white",
          }}
        >
          Current: {selectedComponent}
        </div>
        <SelectedComponent
          onComplete={() => console.log(`${selectedComponent} completed`)}
          onRetry={() => console.log(`${selectedComponent} retry`)}
          onNavigateToNextQuestion={() =>
            console.log(`${selectedComponent} navigate to next`)
          }
          onNavigateToQuestion={() =>
            console.log(`${selectedComponent} navigate to question`)
          }
          onNavigateToClipGame1_2={() =>
            console.log(`${selectedComponent} navigate to clipgame1_2`)
          }
          onNavigateToClipGame1_3={() =>
            console.log(`${selectedComponent} navigate to clipgame1_3`)
          }
          onNavigateToClipGame1_4={() =>
            console.log(`${selectedComponent} navigate to clipgame1_4`)
          }
          onNavigateToClipGame1_5={() =>
            console.log(`${selectedComponent} navigate to clipgame1_5`)
          }
          onNavigateToClipGame1_6={() =>
            console.log(`${selectedComponent} navigate to clipgame1_6`)
          }
          onNavigateToClipGame1_7={() =>
            console.log(`${selectedComponent} navigate to clipgame1_7`)
          }
          onNavigateToClipGame1_8={() =>
            console.log(`${selectedComponent} navigate to clipgame1_8`)
          }
          onNavigateToClipGame1_9={() =>
            console.log(`${selectedComponent} navigate to clipgame1_9`)
          }
        />
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "white",
          marginBottom: "30px",
          fontSize: "2.5rem",
          textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
        }}
      >
        Component Test Page
      </h1>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <input
          type="text"
          placeholder="Search components..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "12px 20px",
            fontSize: "16px",
            border: "none",
            borderRadius: "25px",
            width: "300px",
            background: "rgba(255, 255, 255, 0.9)",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
          }}
        />
      </div>

      {Object.entries(categorizedComponents).map(
        ([category, components]) =>
          components.length > 0 && (
            <div key={category} style={{ marginBottom: "40px" }}>
              <h2
                style={{
                  color: "white",
                  borderBottom: "2px solid rgba(255,255,255,0.3)",
                  paddingBottom: "10px",
                  marginBottom: "20px",
                  fontSize: "1.5rem",
                }}
              >
                {category} ({components.length})
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                  gap: "15px",
                }}
              >
                {components.map((componentName) => (
                  <button
                    key={componentName}
                    onClick={() => handleComponentSelect(componentName)}
                    style={{
                      padding: "15px 20px",
                      fontSize: "14px",
                      border: "none",
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.9)",
                      color: "#333",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                      fontWeight: "500",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = "white";
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 20px rgba(0,0,0,0.2)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.9)";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 15px rgba(0,0,0,0.1)";
                    }}
                  >
                    {componentName}
                  </button>
                ))}
              </div>
            </div>
          )
      )}

      {filteredComponents.length === 0 && (
        <div
          style={{
            textAlign: "center",
            color: "white",
            fontSize: "18px",
            marginTop: "50px",
            background: "rgba(255, 255, 255, 0.1)",
            padding: "30px",
            borderRadius: "15px",
          }}
        >
          No components found matching &quot;{searchTerm}&quot;
        </div>
      )}

      <div
        style={{
          marginTop: "50px",
          textAlign: "center",
          color: "rgba(255, 255, 255, 0.8)",
          fontSize: "14px",
        }}
      >
        Total Components: {Object.keys(componentMap).length}
      </div>
    </div>
  );
};

export default TestPage;
