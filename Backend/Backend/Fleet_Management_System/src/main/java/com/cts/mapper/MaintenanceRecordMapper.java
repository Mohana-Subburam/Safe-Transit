package com.cts.mapper;
 
import com.cts.dto.response.MaintenanceRecordResponse;
import com.cts.entity.MaintenanceRecord;
 
public class MaintenanceRecordMapper {
 
    public static MaintenanceRecordResponse toResponse(MaintenanceRecord m) {
        return MaintenanceRecordResponse.builder()
                .maintId(m.getMaintId())
                // NULL-SAFE: vehicle may be null for legacy records
                .vehicleId(m.getVehicle() != null
                        ? m.getVehicle().getVehicleId() : null)
                .vehicleRegNumber(m.getVehicle() != null
                        ? m.getVehicle().getRegNumber() : null)
                .taskDescription(m.getTaskDescription())
                .performedBy(m.getPerformedBy())
                .performedAt(m.getPerformedAt())
                .cost(m.getCost())
                .status(m.getStatus())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                // NULL-SAFE: fleetManager may be null for legacy records
                .fleetManger(m.getFleetManager() != null
                        ? m.getFleetManager().getFleetManagerId() : null)
                .build();
    }
}
 