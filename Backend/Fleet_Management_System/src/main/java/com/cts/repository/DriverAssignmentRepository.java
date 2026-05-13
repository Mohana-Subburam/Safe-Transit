package com.cts.repository;

import com.cts.entity.DriverAssignment;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DriverAssignmentRepository extends JpaRepository<DriverAssignment,Long>{
	// Find all assignments for a specific driver
    List<DriverAssignment> findByDriverDriverId(Long driverId);
}
