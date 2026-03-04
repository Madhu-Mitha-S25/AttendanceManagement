package com.example.Attentance.repository;

import com.example.Attentance.model.Leave;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeaveRepository extends JpaRepository<Leave, Long> {

    List<Leave> findByStudentId(Long studentId);

    List<Leave> findByStatus(String status);
}
