package com.cts.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CustomerUserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider())
            .authorizeHttpRequests(auth -> auth

                /* ---------- PUBLIC ---------- */
                .requestMatchers(
                        "/auth/**",
                        "/swagger-ui/**",
                        "/swagger-ui.html",
                        "/v3/api-docs/**"
                ).permitAll()

                /* ---------- ADMIN ---------- */
                .requestMatchers("GET", "/admin/get/**").hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/admin/update/**").hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/audit-logs/**")
                .hasRole("ADMINISTRATOR")

                /* ---------- PASSENGER ---------- */
                .requestMatchers("POST", "/passengers/passenger-create")
                	.permitAll()
                .requestMatchers("PUT", "/passengers/passenger-update-*")
                    .hasAnyRole("PASSENGER")
                .requestMatchers("DELETE", "/passengers/passenger-delete-*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")
                .requestMatchers("GET", "/passengers/passenger-get-*")
                    .hasAnyRole("ADMINISTRATOR","PASSENGER")
                .requestMatchers("GET", "/passengers/passenger-getAll")
                    .hasAnyRole("ADMINISTRATOR","PASSENGER")
                    /* ---------- PASSENGER REPORTS ---------- */   
 
                    .requestMatchers("POST", "/passenger-reports/report-*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")
                .requestMatchers("PUT", "/passenger-reports/passengers/*/reports/*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")
                .requestMatchers("DELETE", "/passenger-reports/report-delete-*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")
                .requestMatchers("GET", "/passenger-reports/passengerReport-getAll")
                    .hasAnyRole("ADMINISTRATOR","COMPLIANCE_OFFICER")
                .requestMatchers("GET", "/passenger-reports/report-passengers-*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")
                .requestMatchers("GET", "/passenger-reports/report-*")
                    .hasAnyRole("PASSENGER", "ADMINISTRATOR")

                /* ---------- DRIVER ---------- */
                .requestMatchers("POST", "/drivers/driver-create")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/drivers/update/**")
                    .hasAnyRole("ADMINISTRATOR", "FLEET_MANAGER")
                .requestMatchers("DELETE", "/drivers/delete-DriverId-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/drivers/**")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER", "FLEET_MANAGER", "OPERATIONS_MANAGER","DRIVER")

                /* ---------- DISPATCHER ---------- */
                .requestMatchers("POST", "/dispatchers/dispatcher-create")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/dispatchers/update/**")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("DELETE", "/dispatchers/delete/**")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/dispatchers/**")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER", "DISPATCHER")

                /* ---------- FLEET MANAGER ---------- */
                .requestMatchers("POST", "/fleetManagers/fleet-create")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/fleetManagers/update-fleetId-*")
                    .hasAnyRole("ADMINISTRATOR", "FLEET_MANAGER")
                .requestMatchers("DELETE", "/fleetManagers/delete-fleetID-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/fleetManagers/**")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER", "FLEET_MANAGER")

                /* ---------- COMPLIANCE OFFICER ---------- */
                .requestMatchers("POST", "/compliance-officers/compliance-create")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/compliance-officers/update/**")
                    .hasAnyRole("ADMINISTRATOR", "COMPLIANCE_OFFICER")
                .requestMatchers("DELETE", "/compliance-officers/delete/**")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/compliance-officers/**")
                    .hasAnyRole("ADMINISTRATOR", "COMPLIANCE_OFFICER", "AUDITOR")

                /* ---------- OPERATIONS MANAGER ---------- */
                .requestMatchers("POST", "/operations-managers/operation-create")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("PUT", "/operations-managers/operation-update-*")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER")
                .requestMatchers("DELETE", "/operations-managers/operation-delete-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/operations-managers/**")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER")

                /* ---------- VEHICLE ---------- */
                .requestMatchers("POST", "/vehicles/vehicle-create")
                    .hasAnyRole("ADMINISTRATOR", "FLEET_MANAGER")
                .requestMatchers("PUT", "/vehicles/vehicle-update-*")
                    .hasAnyRole("ADMINISTRATOR", "FLEET_MANAGER")
                .requestMatchers("DELETE", "/vehicles/vehicle-delete-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/vehicles/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "FLEET_MANAGER",
                        "DISPATCHER",
                        "OPERATIONS_MANAGER",
                        "COMPLIANCE_OFFICER",
                        "DRIVER"
                )

                /* ---------- ROUTE & SCHEDULE ---------- */
                .requestMatchers("POST", "/route/route-create")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER")
                .requestMatchers("PUT", "/route/route-update-*")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER")
                .requestMatchers("DELETE", "/route/route-delete-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/route/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "DISPATCHER",
                        "DRIVER",
                        "PASSENGER",
                        "OPERATIONS_MANAGER"
                )

                .requestMatchers("POST", "/route-schedules/schedule-create")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER")
                .requestMatchers("PUT", "/route-schedules/schedule-update-*")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER")
                .requestMatchers("DELETE", "/route-schedules/schedule-delete-*")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER")
                .requestMatchers("GET", "/route-schedules/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "DISPATCHER",
                        "DRIVER",
                        "OPERATIONS_MANAGER",
                        "PASSENGER"
                )

                /* ---------- DRIVER ASSIGNMENTS ---------- */
                    .requestMatchers("GET", "/driver-assignments/driver-*")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER", "OPERATIONS_MANAGER", "DRIVER")
                .requestMatchers("/driver-assignments/**")
                    .hasAnyRole("ADMINISTRATOR", "DISPATCHER", "OPERATIONS_MANAGER")
                /* ---------- INSPECTION ---------- */
                .requestMatchers("POST", "/inspection-records/**")
                    .hasAnyRole("ADMINISTRATOR", "COMPLIANCE_OFFICER")
                .requestMatchers("PUT", "/inspection-records/**")
                    .hasAnyRole("ADMINISTRATOR", "COMPLIANCE_OFFICER")
                .requestMatchers("DELETE", "/inspection-records/**")
                    .hasAnyRole("ADMINISTRATOR", "COMPLIANCE_OFFICER")
                .requestMatchers("GET", "/inspection-records/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "COMPLIANCE_OFFICER",
                        "FLEET_MANAGER",
                        "OPERATIONS_MANAGER"
                )

                /* ---------- KPI ---------- */
                .requestMatchers("POST", "/kpis/kpi-create")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER")
                .requestMatchers("PUT", "/kpis/kpi-update-*")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER")
                .requestMatchers("DELETE", "/kpis/kpi-delete-*")
                    .hasRole("ADMINISTRATOR")
                .requestMatchers("GET", "/kpis/**")
                    .hasAnyRole("ADMINISTRATOR", "OPERATIONS_MANAGER", "AUDITOR")

                /* ---------- MAINTENANCE ---------- */
                .requestMatchers("/maintenance-plans/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "FLEET_MANAGER",
                        "COMPLIANCE_OFFICER",
                        "OPERATIONS_MANAGER"
                )
                .requestMatchers("/maintenance-Records/**")
                    .hasAnyRole(
                        "ADMINISTRATOR",
                        "FLEET_MANAGER",
                        "COMPLIANCE_OFFICER",
                        "OPERATIONS_MANAGER"
                )
                    /* ---------- TRIP LOG ---------- */
                    .requestMatchers("POST", "/trip-logs/tripLog-create")
                        .hasAnyRole("DRIVER")
                    .requestMatchers("PUT", "/trip-logs/tripLog-update-*")
                        .hasAnyRole("DRIVER")
                    .requestMatchers("DELETE", "/trip-logs/tripLog-delete-*")
                        .hasAnyRole("DRIVER")
                    .requestMatchers("GET", "/trip-logs/**")
                        .hasAnyRole("ADMINISTRATOR", "DISPATCHER", "DRIVER")

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}