package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.service.AuthService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/verify-student-id/{studentId}")
    public Map<String, Object> verifyStudentId(@PathVariable String studentId) {
        return authService.verifyIssuedStudentId(studentId);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        return authService.login(body.getOrDefault("emailOrId", ""), body.getOrDefault("password", ""));
    }

    @PostMapping("/register")
    public Student register(@RequestBody Map<String, String> body) {
        return authService.registerStudent(body);
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(@RequestBody Map<String, String> body) {
        return authService.changePassword(
                body.getOrDefault("email", ""),
                body.getOrDefault("currentPassword", ""),
                body.getOrDefault("newPassword", "")
        );
    }

    @PostMapping("/recover-password")
    public Map<String, Object> recoverPassword(@RequestBody Map<String, String> body) {
        return authService.recoverPassword(body.getOrDefault("emailOrId", ""));
    }

    @PostMapping("/admin/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> adminResetPassword(@RequestBody Map<String, String> body) {
        return authService.adminResetPassword(
                body.getOrDefault("identifierOrEmail", ""),
                body.getOrDefault("newPassword", "")
        );
    }
}
