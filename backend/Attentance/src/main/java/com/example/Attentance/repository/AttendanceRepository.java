package com.example.Attentance.repository;

import com.example.Attentance.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    Optional<Attendance> findByStudentId(Long studentId);
}
