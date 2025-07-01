-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: mysql
-- Generation Time: Jul 01, 2025 at 04:26 PM
-- Server version: 9.3.0
-- PHP Version: 8.2.27

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `mydatabase`
--

-- --------------------------------------------------------

--
-- Table structure for table `choices`
--

CREATE TABLE `choices` (
  `choice_id` int NOT NULL,
  `question_id` int DEFAULT NULL,
  `choice_text` varchar(255) NOT NULL,
  `score` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `choices`
--

INSERT INTO `choices` (`choice_id`, `question_id`, `choice_text`, `score`) VALUES
(1, 1, 'วันนี้เดินทางมาอย่างไรคะ ', 10),
(2, 1, 'วันนี้ดูสีหน้าไม่สดชื่นเลยนะคะ', -5),
(3, 1, 'วันนี้ทานข้าวมาเรียบร้อยแล้วใช่มั้ยคะ', 10),
(4, 2, 'การฟังด้วยความเข้าใจ \n(Emphathic listening)', 10),
(5, 2, 'การใช้ความเงียบ \n(Using silence)', -5),
(6, 2, 'การกล่าวต้อนรับและทักทาย \n(Greeting)', -5),
(7, 3, 'คุณรู้สึกอย่างไรกับเหตุการณ์ที่เกิดขึ้น', 10),
(8, 3, 'คุณไม่เห็นด้วยกับเรื่องนี้ใช่มั้ยคะ', -5),
(9, 3, 'ทำไมคุณถึงรู้สึกว่าพ่อไม่รัก', 5),
(10, 4, 'การทวนประโยค (Paraphrasing)', -5),
(11, 4, 'การสะท้อนความรู้สึก \n(Reflection of feeling)', 10),
(12, 4, 'การใช้คำถามปลายเปิด\n(Opened questioning)', -5),
(13, 5, 'การทวนประโยค (Paraphrasing)', 10),
(14, 5, 'การสะท้อนความรู้สึก \n(Reflection of feeling)', -5),
(15, 5, 'การตีความ\n(Interpreting)', -5),
(16, 6, 'การทวนประโยค (Paraphrasing)', -5),
(17, 6, 'การสะท้อนความรู้สึก \n(Reflection of feeling)', -5),
(18, 6, 'การตีความ\n(Interpreting)', 10),
(19, 7, 'การทำความกระจ่าง (Clarification)', 10),
(20, 7, 'การสะท้อนความรู้สึก \n(Reflection of feeling)', -5),
(21, 7, 'การตีความ\n(Interpreting)', -5),
(22, 8, 'การให้ข้อมูล (Giving information)', 10),
(23, 8, 'การให้คำแนะนำ\n(Giving advice)', -5),
(24, 8, 'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับบริการ\n(Giving approval)', -5),
(25, 9, 'การให้ข้อมูล (Giving information)', -5),
(26, 9, 'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับบริการ\n(Giving approval)', -5),
(27, 9, 'การสรุปความ\n(Summarizing)', 10),
(28, 10, 'ไม่เหมาะสม เพราะเป็นการแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับคำปรึกษา (Giving approval)', 10),
(29, 10, 'เหมาะสม เพราะเป็นการยอมรับอย่างไม่มีเงื่อนไข', -5),
(30, 10, 'ไม่เหมาะสม เพราะเป็นการปลอบใจผู้รับคำปรึกษา (Using reassuring cliche)', -5);

-- --------------------------------------------------------

--
-- Table structure for table `questions`
--

CREATE TABLE `questions` (
  `question_id` int NOT NULL,
  `title` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `questions`
--

INSERT INTO `questions` (`question_id`, `title`) VALUES
(1, 'ข้อใดเป็นการเริ่มต้นสนทนาด้วยการใช้เทคนิค (Greeting)'),
(2, 'จากคลิปวิดีโอผู้ให้คำปรึกษาใช้เทคนิคใด '),
(3, 'ข้อใดเป็นการใช้เทคนิคการตั้งคำถาม \n(Opened questioning) ได้เหมาะสม'),
(4, 'ผู้ให้คำปรึกษา: ผมไม่เข้าใพ่อของผมจริง ๆ เช้าบอกให้ทำอีกอย่าง เย็นบอกให้ทำอีกอย่าง\nผู้ให้คำปรึกษา: คุณรู้สึกไม่พอใจพ่อของคุณ \n“บทสนทนาดังกล่าวเป็นการใช้เทคนิคใดในการให้คำปรึกษา”'),
(5, 'การพูดซ้ำคำพูดหรือข้อความที่ผู้รับคำปรึกษาพูดไปแล้วในรูปแบบที่กระชับกว่า'),
(6, 'ผู้ให้คำปรึกษาใช้เทคนิคใด'),
(7, 'ผู้ให้คำปรึกษา: ผมเบื่อมากครับ รู้สึกเป็นภาระให้เค้าตลอด\nผู้ให้คำปรึกษา: เขานี่หมายถึงใครคะ\n“ผู้ให้คำปรึกษาใช้เทคนิคใด”'),
(8, 'ผู้ให้คำปรึกษาใช้เทคนิคใด'),
(9, 'ผู้ให้คำปรึกษาใช้เทคนิคใด'),
(10, 'ผู้ให้คำปรึกษาใช้เทคนิคเหมาะสมหรือไม่เพราะเหตุใด');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL,
  `email` varchar(55) NOT NULL,
  `student_id` varchar(10) NOT NULL,
  `firstname` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `profile_pic_url` varchar(255) DEFAULT NULL,
  `score` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `choices`
--
ALTER TABLE `choices`
  ADD PRIMARY KEY (`choice_id`),
  ADD KEY `choices_question_id_fkey` (`question_id`);

--
-- Indexes for table `questions`
--
ALTER TABLE `questions`
  ADD PRIMARY KEY (`question_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `users_email_key` (`email`),
  ADD UNIQUE KEY `users_student_id_key` (`student_id`),
  ADD UNIQUE KEY `users_profile_pic_url_key` (`profile_pic_url`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `choices`
--
ALTER TABLE `choices`
  MODIFY `choice_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `question_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `choices`
--
ALTER TABLE `choices`
  ADD CONSTRAINT `choices_question_id_fkey` FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
