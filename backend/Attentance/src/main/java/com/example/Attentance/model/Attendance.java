package com.example.Attentance.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "Attendance")
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int totalClasses;

    private int attendedClasses;

    @OneToOne
    @JoinColumn(name = "student_id")
    private User student;
}
