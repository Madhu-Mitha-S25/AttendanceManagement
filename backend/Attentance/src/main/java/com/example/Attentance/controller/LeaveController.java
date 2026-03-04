package com.example.Attentance.controller;

import com.example.Attentance.model.Leave;
import com.example.Attentance.model.User;
import com.example.Attentance.repository.LeaveRepository;
import com.example.Attentance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave")
//@CrossOrigin(origins = "*")
public class LeaveController {

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private UserRepository userRepository;

    // 1️⃣ Student Apply Leave
    @PostMapping("/apply/{studentId}")
    public Leave applyLeave(@PathVariable Long studentId,
                            @RequestBody Leave leave) {

        User student = userRepository.findById(studentId).orElseThrow();

        if (!student.getRole().equals("STUDENT")) {
            throw new RuntimeException("Access Denied! Only Students can apply leave.");
        }

        leave.setStudent(student);
        leave.setStatus("PENDING");

        return leaveRepository.save(leave);
    }


    // 2️⃣ Student View Leave History
    @GetMapping("/history/{studentId}")
    public List<Leave> getStudentLeaves(@PathVariable Long studentId) {
        return leaveRepository.findByStudentId(studentId);
    }

    // 3️⃣ Faculty View Pending Leaves
    @GetMapping("/pending")
    public List<Leave> getPendingLeaves() {
        return leaveRepository.findByStatus("PENDING");
    }

    // 4️⃣ Faculty Approve / Reject
    @PutMapping("/update/{facultyId}/{leaveId}")
    public Leave updateStatus(@PathVariable Long facultyId,
                              @PathVariable Long leaveId,
                              @RequestParam String status) {

        User faculty = userRepository.findById(facultyId).orElseThrow();

        if (!faculty.getRole().equals("FACULTY")) {
            throw new RuntimeException("Access Denied! Only Faculty can approve leave.");
        }

        Leave leave = leaveRepository.findById(leaveId).orElseThrow();
        leave.setStatus(status);

        return leaveRepository.save(leave);
    }

}
