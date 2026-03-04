package com.example.Attentance.controller;

import com.example.Attentance.model.User;
import com.example.Attentance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
//@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // 1️⃣ Admin adds student or faculty
    @PostMapping("/admin/add-user/{adminId}")
    public User addUser(@PathVariable Long adminId,
                        @RequestBody User user) {

        User admin = userRepository.findById(adminId).orElseThrow();

        if (!admin.getRole().equals("ADMIN")) {
            throw new RuntimeException("Access Denied! Only Admin can add users.");
        }

        return userRepository.save(user);
    }


    // 2️⃣ Login API
    @PostMapping("/login")
    public User login(@RequestBody User user) {

        Optional<User> existingUser =
                userRepository.findByEmail(user.getEmail());

        if (existingUser.isPresent() &&
                existingUser.get().getPassword().equals(user.getPassword())) {

            return existingUser.get();
        } else {
            throw new RuntimeException("Invalid Credentials");
        }
    }
    @GetMapping("/test")
    public String test() {
        return "CORS working";
    }




    // 3️⃣ Get all users (NEW)
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 4️⃣ Get users by role (NEW)
    @GetMapping("/users/role/{role}")
    public List<User> getUsersByRole(@PathVariable String role) {
        return userRepository.findByRole(role);
    }

    // 5️⃣ Get user by ID (NEW - Optional but useful)
    @GetMapping("/users/{id}")
    public User getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }


    // 6️⃣ Delete user (NEW - Optional but useful)
    @DeleteMapping("/admin/delete-user/{adminId}/{userId}")
    public void deleteUser(@PathVariable Long adminId, @PathVariable Long userId) {
        User admin = userRepository.findById(adminId).orElseThrow();

        if (!admin.getRole().equals("ADMIN")) {
            throw new RuntimeException("Access Denied! Only Admin can delete users.");
        }

        userRepository.deleteById(userId);
    }
}
