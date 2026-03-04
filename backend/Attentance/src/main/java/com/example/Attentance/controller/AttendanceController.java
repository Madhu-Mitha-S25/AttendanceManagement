package com.example.Attentance.controller;

import com.example.Attentance.model.Attendance;
import com.example.Attentance.model.User;
import com.example.Attentance.repository.AttendanceRepository;
import com.example.Attentance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/attendance")
//@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private UserRepository userRepository;

    // 1️⃣ Faculty creates attendance record for student
    @PostMapping("/create/{studentId}")
    public Attendance createAttendance(@PathVariable Long studentId) {

        User student = userRepository.findById(studentId).orElseThrow();

        Attendance attendance = new Attendance();
        attendance.setStudent(student);
        attendance.setTotalClasses(0);
        attendance.setAttendedClasses(0);

        return attendanceRepository.save(attendance);
    }

    // 2️⃣ Faculty updates attendance
    @PutMapping("/update/{facultyId}/{studentId}")
    public Attendance updateAttendance(@PathVariable Long facultyId,
                                       @PathVariable Long studentId,
                                       @RequestParam int total,
                                       @RequestParam int attended) {

        User faculty = userRepository.findById(facultyId).orElseThrow();

        if (!faculty.getRole().equals("FACULTY")) {
            throw new RuntimeException("Access Denied! Only Faculty can update attendance.");
        }

        Attendance attendance =
                attendanceRepository.findByStudentId(studentId).orElseThrow();

        attendance.setTotalClasses(total);
        attendance.setAttendedClasses(attended);

        return attendanceRepository.save(attendance);
    }


    // 3️⃣ Student views attendance
    @GetMapping("/view/{studentId}")
    public Attendance viewAttendance(@PathVariable Long studentId) {
        return attendanceRepository.findByStudentId(studentId).orElseThrow();
    }
}
