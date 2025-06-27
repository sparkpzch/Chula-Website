-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: mysql
-- Generation Time: Jun 27, 2025 at 11:34 AM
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
(1, 1, 'วันนี\0เดินทางมาอย่างไรคะ (Greeting)', 10),
(2, 1, 'วันนี\0ดูสีหน้าไม่สดชื\0นเลยนะคะ (Giving information)', 0),
(3, 1, 'วันนี\0ทานข้าวมาเรียบร้อยแล้วใช่มั\0ยคะ (Closed questioning)', 0),
(4, 2, 'การ\0งด้วยความเข้าใจ (EMPATHIC LISTENING)', 10),
(5, 2, 'การใช้ความเงียบ (USING SILENCE)', 0),
(6, 2, 'การกล่าวต้อนรับและทักทาย (GREETING)', 0),
(7, 3, 'คุณรู้สึกอย่างไรก็เหตุการณ์ที\0เกิดขึ\0น (OPENED QUESTIONING)', 10),
(8, 3, 'คุณไม่เห็นด้วยกับเรื\0องนี\0ใช่มั\0ยคะ (CLOSED QUESTIONING)', 0),
(9, 3, 'เพราะอะไรที\0ทําให้คุณรู้สึกว่าพ่อไม่รัก (OPENED QUESTIONING)', 10),
(10, 4, 'การทวนประโยค (PARAPHRASING)', 0),
(11, 4, 'การสะท้อนความรู้สึก (REFLECTION OF FEELING)', 10),
(12, 4, 'การใช้คําถามปลายเปิด (OPENED QUESTIONING)', 0),
(13, 5, 'การทวนประโยค (PARAPHRASING)', 10),
(14, 5, 'การสะท้อนความรู้สึก (REFLECTION OF FEELING)', 0),
(15, 5, 'การตีความ (INTERPRETING)', 0),
(16, 6, 'การทวนประโยค(PARAPHRASING)', 0),
(17, 6, 'การสะท้อนความรู้สึก\r\n(REFLECTION OF FEELING)', 0),
(18, 6, 'การตีความ (INTERPRETING)', 10),
(19, 7, 'การทําความกระจ่าง (CLARIFICATION)', 10),
(20, 7, 'การสะท้อนความรู้สึก\r\n(REFLECTION OF FEELING)', 0),
(21, 7, 'การตีความ (INTERPRETING)', 0),
(22, 8, 'การให้ข้อมูล (GIVING\r\nINFORMATION)', 10),
(23, 8, 'การให้คําแนะนํา (GIVING\r\nADVICE)', 0),
(24, 8, 'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระ\r\nทําของผู้รับคําปรึกษา (GIVING APPROVAL)', 0),
(25, 9, 'การให้ข้อมูล (GIVING\r\nINFORMATION)', 0),
(26, 9, 'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระ\r\nทําของผู้รับคําปรึกษา (GIVING APPROVAL)', 0),
(27, 9, 'การสรุปความ (SUMMARIZING)', 10),
(28, 10, 'ไม่เหมาะสม เพราะการแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทําของผู้รับคําปรึกษา (GIVING APPROVAL)', 10),
(29, 10, 'เหมาะสม เพราะเป็นการยอมรับอย่างไม่มีเงื\0อนไข', 0),
(30, 10, 'ไม่เหมาะสม เพราะเป็นการปลอบใจผู้รับคําปรึกษา(USING REASSURING CLICHÉ)', 0);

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
(1, 'เทคนิคใดใช้ในการเริ่มต้นสนทนาเพื่อสร้างสัมพันธภาพกับผู้รับคําปรึกษา‌'),
(2, 'จากคลิปวิดีโอผู้ให้คําปรึกษาใช้เทคนิคใด'),
(3, 'ข้อใดใช้เทคนิคการตั้งคําถาม (Questioning) ได้เหมาะสม'),
(4, 'บทสนทนาต่อไปนี้เป็นการใช้เทคนิดใดในการให้คําปรึกษา‌\r\nผู้รับคําปรึกษา: ผมไม่เข้าใจพ่อของผมจริง ๆ เช้าบอกให้ทําอีกอย่าง เย็นบอกให้ทําอีก\r\nอย่าง‌\r\nผู้ให้คําปรึกษา: คุณรู้สึกไม่พอใจพ่อของคุณ‌'),
(5, 'การพูดซํ้าคําพูดหรือข้อความที่ผู้รับคําปรึกษาพูดไปแล้วในรูปแบบที่กระชับกว่า‌ ‌'),
(6, 'ผู้ให้คําปรึกษาใช้เทคนิคใด‌'),
(7, 'ผู้ให้คําปรึกษาใช้เทคนิคใด‌'),
(8, 'ผู้ให้คําปรึกษาใช้เทคนิคใดในการสนทนา'),
(9, 'ผู้ให้คําปรึกษาใช้เทคนิคใดในการสนทนา'),
(10, 'ผู้ให้คําปรึกษาใช้เทคนิคเหมาะสมหรือไม่เหมาะสมเพราะเหตุใด');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL,
  `email` varchar(55) NOT NULL,
  `student_id` varchar(10) NOT NULL,
  `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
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
  ADD KEY `question_id` (`question_id`);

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
  ADD UNIQUE KEY `UQ_UserName` (`username`),
  ADD UNIQUE KEY `email_unique` (`email`),
  ADD UNIQUE KEY `student_id_unique` (`student_id`),
  ADD UNIQUE KEY `profile_pic_url` (`profile_pic_url`);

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
  ADD CONSTRAINT `choices_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
