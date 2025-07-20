-- MySQL dump 10.13  Distrib 9.3.0, for macos15.4 (arm64)
--
-- Host: stin-counseling-db.c1i42ysoi7go.ap-southeast-1.rds.amazonaws.com    Database: mydatabase
-- ------------------------------------------------------
-- Server version	8.4.5

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--


--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;

--
-- Table structure for table `choices`
--

DROP TABLE IF EXISTS `choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choices` (
  `choice_id` int NOT NULL AUTO_INCREMENT,
  `question_id` int DEFAULT NULL,
  `choice_text` varchar(255) NOT NULL,
  `score` int NOT NULL,
  PRIMARY KEY (`choice_id`),
  KEY `choices_question_id_fkey` (`question_id`),
  CONSTRAINT `choices_question_id_fkey` FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choices`
--

/*!40000 ALTER TABLE `choices` DISABLE KEYS */;
INSERT INTO `choices` VALUES (1,1,'วันนี้เดินทางมาอย่างไรคะ ',10),(2,1,'วันนี้ดูสีหน้าไม่สดชื่นเลยนะคะ',-5),(3,1,'วันนี้ทานข้าวมาเรียบร้อยแล้วใช่มั้ยคะ',10),(4,2,'การฟังด้วยความเข้าใจ \n(Emphathic listening)',10),(5,2,'การใช้ความเงียบ \n(Using silence)',-5),(6,2,'การกล่าวต้อนรับและทักทาย \n(Greeting)',-5),(7,3,'คุณรู้สึกอย่างไรกับเหตุการณ์ที่เกิดขึ้น',10),(8,3,'คุณไม่เห็นด้วยกับเรื่องนี้ใช่มั้ยคะ',-5),(9,3,'ทำไมคุณถึงรู้สึกว่าพ่อไม่รัก',5),(10,4,'การทวนประโยค (Paraphrasing)',-5),(11,4,'การสะท้อนความรู้สึก \n(Reflection of feeling)',10),(12,4,'การใช้คำถามปลายเปิด\n(Opened questioning)',-5),(13,5,'การทวนประโยค (Paraphrasing)',10),(14,5,'การสะท้อนความรู้สึก \n(Reflection of feeling)',-5),(15,5,'การตีความ\n(Interpreting)',-5),(16,6,'การทวนประโยค (Paraphrasing)',-5),(17,6,'การสะท้อนความรู้สึก \n(Reflection of feeling)',-5),(18,6,'การตีความ\n(Interpreting)',10),(19,7,'การทำความกระจ่าง (Clarification)',10),(20,7,'การสะท้อนความรู้สึก \n(Reflection of feeling)',-5),(21,7,'การตีความ\n(Interpreting)',-5),(22,8,'การให้ข้อมูล (Giving information)',10),(23,8,'การให้คำแนะนำ\n(Giving advice)',-5),(24,8,'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับบริการ\n(Giving approval)',-5),(25,9,'การให้ข้อมูล (Giving information)',-5),(26,9,'การแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับบริการ\n(Giving approval)',-5),(27,9,'การสรุปความ\n(Summarizing)',10),(28,10,'ไม่เหมาะสม เพราะเป็นการแสดงความเห็นด้วยกับข้อคิดเห็นหรือการกระทำของผู้รับคำปรึกษา (Giving approval)',10),(29,10,'เหมาะสม เพราะเป็นการยอมรับอย่างไม่มีเงื่อนไข',-5),(30,10,'ไม่เหมาะสม เพราะเป็นการปลอบใจผู้รับคำปรึกษา (Using reassuring cliche)',-5),(31,11,'https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game2/Answer+1.1.mp4',10),(32,11,'https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game2/Answer+1.2.mp4',-5),(33,11,'https://stinsgprofile.s3.ap-southeast-1.amazonaws.com/Assets/Game2/Answer+1.3.mp4',-5),(34,12,'สวัสดีค่ะคุณสมใจ วันนี้เดินทางมาอย่างไรคะ (Greeting)',10),(35,12,'สวัสดีค่ะคุณสมใจ วันนี้เป็นอย่างไรบ้างคะ (Opened question)',10),(36,12,'สวัสดีค่ะคุณสมใจ วันนี้สีหน้าดูไม่สดใสเลยนะคะ (Reflection)',-5),(37,13,'เงียบและรอฟังคำตอบ  (Using silence)',5),(38,13,'ตอนนี้คุณสมใจรู้สึกอย่างไรคะ (Opened question)',10),(39,13,'สวัสดีค่ะคุณสมใจ วันนี้สีหน้าดูไม่สดใสเลยนะคะ (Reflection)',-5),(40,14,'คุณอย่ากังวลไปเลยค่ะ  ไม่มีใครคิดว่าคุณเป็นภาระ  (Using reassuring cliche)',-5),(41,14,'คุณสมใจคิดว่าทำอะไรไม่ได้ต้องพึ่งคนอื่นตลอด (Paraphasing)',10),(42,14,'คุณสมใจกำลังรู้สึกว่าตัวเองไม่มีคุณค่า  (Reflection of feeling)',10),(43,15,'คุณสมใจพอจะบอกได้หรือไม่คะว่า มีสาเหตุอื่นอีกหรือไม่ที่ทำให้รู้สึกว่าตัวเองไม่มีคุณค่า  (Opened question)',10),(44,15,'คุณสมใจลองลดความคาดหวังของตัวเองลง อาจจะรู้สึกดีขึ้นนะคะ  (Giving advice)',-5),(45,15,'คุณสมใจคิดว่าข้อจำกัดทางร่างกาย ทำให้ตัวเองทำอะไรไม่ได้อย่างที่คาดหวังและต้องพึ่งพาคนอื่นตลอด จนรู้สึกว่าตัวเองไม่มีคุณค่า  (Summarizing)',10),(46,16,'น้องอาจจะไม่ได้ตั้งใจแสดงท่าทีหงุดหงิดใส่คุณก็ได้นะคะ (Defending)',-5),(47,16,'มาถึงตอนนี้ คุณสมใจพอจะบอกได้มั้ยคะ ว่าอะไรเป็นสาเหตุที่ทำให้คุณรู้สึกเศร้า (Opened question)',10),(48,16,'คุณสมใจทำอะไรไม่ได้เหมือนแต่ก่อนจนทำให้น้องหงุดหงิด (Interpreting)',10),(49,17,'จากผลการประเมินกำลังกล้ามเนื้อของคุณสมใจ อยู่ในระดับต้านแรงได้น้อยกว่าปกติ ยังพอมีแรงทำกิจวัตรประจำวันส่วนตัวได้ (Giving information)',10),(50,17,'วันนี้คุณสมใจดูแข็งแรงขึ้นแล้ว ลองพยายามช่วยงานน้องสาวดูอีกครั้ง รอบนี้อาจจะทำได้ดีกว่าเดิมค่ะ (Giving advice)',-5),(51,17,'คุณสมใจคิดว่า มีอย่างอื่นอีกหรือไม่ที่คุณสมใจพอจะทำด้วยตัวเองได้  (Opened question)',10),(52,18,'จากที่พูดคุยกันเรื่องแขนซ้ายที่เป็นอัมพาต ทำให้ต้องพึ่งพาคนอื่น จนรู้สึกเกิดความไม่สบายใจ แต่จริง ๆ แล้วคุณก็ยังมีศักยภาพที่ยังคงทำสิ่งต่าง ๆ ได้ โดยจะเริ่มจากการช่วยงานที่ง่าย ๆ และคุณสมใจจะพูดคุยกับน้องเพื่อให้เข้าใจคุณมากขึ้น  (Summarizing)',10),(53,18,'ตอนนี้เราคุยกันมาประมาณ 45 นาทีแล้วนะคะ คุณมีวิธีการแก้ไขปัญหาที่เกิดขึ้นแล้ว หลังจากนี้ให้คุณลองไปปฏิบัติตามที่เราได้คุยกัน แล้วมีนัดคุยกันอีกสองสัปดาห์เพื่อมาติดตามผล  (Giving information)',-5);
/*!40000 ALTER TABLE `choices` ENABLE KEYS */;

--
-- Table structure for table `questions`
--

DROP TABLE IF EXISTS `questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `questions` (
  `question_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  PRIMARY KEY (`question_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `questions`
--

/*!40000 ALTER TABLE `questions` DISABLE KEYS */;
INSERT INTO `questions` VALUES (1,'ข้อใดเป็นการเริ่มต้นสนทนาด้วยการใช้เทคนิค (Greeting)'),(2,'จากคลิปวิดีโอผู้ให้คำปรึกษาใช้เทคนิคใด '),(3,'ข้อใดเป็นการใช้เทคนิคการตั้งคำถาม \n(Opened questioning) ได้เหมาะสม'),(4,'ผู้ให้คำปรึกษา: ผมไม่เข้าใพ่อของผมจริง ๆ เช้าบอกให้ทำอีกอย่าง เย็นบอกให้ทำอีกอย่าง\nผู้ให้คำปรึกษา: คุณรู้สึกไม่พอใจพ่อของคุณ \n“บทสนทนาดังกล่าวเป็นการใช้เทคนิคใดในการให้คำปรึกษา”'),(5,'การพูดซ้ำคำพูดหรือข้อความที่ผู้รับคำปรึกษาพูดไปแล้วในรูปแบบที่กระชับกว่า'),(6,'ผู้ให้คำปรึกษาใช้เทคนิคใด'),(7,'ผู้ให้คำปรึกษา: ผมเบื่อมากครับ รู้สึกเป็นภาระให้เค้าตลอด\nผู้ให้คำปรึกษา: เขานี่หมายถึงใครคะ\n“ผู้ให้คำปรึกษาใช้เทคนิคใด”'),(8,'ผู้ให้คำปรึกษาใช้เทคนิคใด'),(9,'ผู้ให้คำปรึกษาใช้เทคนิคใด'),(10,'ผู้ให้คำปรึกษาใช้เทคนิคเหมาะสมหรือไม่เพราะเหตุใด'),(11,'กรุณาเลือกวิดีโอที่ถูกต้อง'),(12,'กรุณาเลือกคำตอบที่ถูกต้อง'),(13,'กรุณาเลือกคำตอบที่ถูกต้อง'),(14,'กรุณาเลือกคำตอบที่ถูกต้อง'),(15,'กรุณาเลือกคำตอบที่ถูกต้อง'),(16,'กรุณาเลือกคำตอบที่ถูกต้อง'),(17,'กรุณาเลือกคำตอบที่ถูกต้อง'),(18,'กรุณาเลือกคำตอบที่ถูกต้อง');
/*!40000 ALTER TABLE `questions` ENABLE KEYS */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(55) NOT NULL,
  `student_id` varchar(10) NOT NULL,
  `firstname` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `profile_pic_url` varchar(255) DEFAULT NULL,
  `score` int DEFAULT '0',
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;

--
-- Dumping routines for database 'mydatabase'
--
