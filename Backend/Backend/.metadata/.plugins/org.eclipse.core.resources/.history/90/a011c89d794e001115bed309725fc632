package com.cts.controller;

import com.cts.api.APIResponse;
import com.cts.entity.AuditLog;
import com.cts.repository.AuditLogRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    // GET /audit-logs?page=0&size=50
    // Returns paginated audit logs sorted by latest first
    // Only ADMINISTRATOR can access — enforced by SecurityConfig
    @GetMapping
    public ResponseEntity<APIResponse<Page<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size) {

        Page<AuditLog> logs = auditLogRepository.findAll(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "performedAt"))
        );

        return ResponseEntity.ok(
                new APIResponse<>("success", "Audit logs fetched", logs)
        );
    }
}