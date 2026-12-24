package edu.dbu.clearance.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://localhost:5500}")
    private String allowedOrigins;

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, authEx) -> {
                    res.setStatus(HttpStatus.UNAUTHORIZED.value());
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.getWriter().write("{\"message\":\"Authentication required. Please sign in.\"}");
                })
                .accessDeniedHandler((req, res, accessEx) -> {
                    res.setStatus(HttpStatus.FORBIDDEN.value());
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.getWriter().write("{\"message\":\"Access denied. Insufficient role permissions.\"}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // Public auth & certificate verification endpoints only
                .requestMatchers("/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/recover-password", "/api/v1/auth/verify-student-id/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/public/**", "/api/v1/clearances/verify/**", "/api/v1/academics/**").permitAll()

                // Authenticated password change
                .requestMatchers("/api/v1/auth/change-password").authenticated()

                // Admin-only endpoints
                .requestMatchers("/api/v1/auth/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/academics/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/officers/me").hasAnyRole("DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers("/api/v1/officers/**", "/api/v1/reports/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/departments/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/departments/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/departments/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/students/next-id").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/students/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/students/**").hasRole("ADMIN")

                // Department Officer & Admin endpoints
                .requestMatchers("/api/v1/materials/**").hasAnyRole("DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/clearances/*/review").hasAnyRole("DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/clearances").hasAnyRole("DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/students/**").hasAnyRole("STUDENT", "DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/students/**").hasAnyRole("STUDENT", "ADMIN")

                // Student & shared authenticated endpoints
                .requestMatchers(HttpMethod.GET, "/api/v1/settings/clearance").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/v1/settings/clearance").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/departments/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/v1/clearances").hasRole("STUDENT")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/clearances/*/resubmit").hasRole("STUDENT")
                .requestMatchers(HttpMethod.GET, "/api/v1/clearances/*/certificate").hasAnyRole("STUDENT", "DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/v1/clearances/student/**").hasAnyRole("STUDENT", "DEPARTMENT_OFFICER", "ADMIN")
                .requestMatchers("/api/v1/notifications/**").hasAnyRole("STUDENT", "DEPARTMENT_OFFICER", "ADMIN")

                // Protect all remaining API endpoints while allowing bundled React static assets & SPA routes
                .requestMatchers("/api/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(Arrays.stream(allowedOrigins.split(",")).map(String::trim).toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
