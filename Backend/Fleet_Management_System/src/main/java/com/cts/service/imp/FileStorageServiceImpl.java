package com.cts.service.imp;

import com.cts.service.FileStorageService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    @Value("${file.storage.path}")
    private String baseStoragePath;

    @Override
    public String storeReportImage(String email, Long reportId, MultipartFile file) {

        try {
            String emailFolder = email.replace("@", "_").replace(".", "_");

            Path folderPath = Paths.get(baseStoragePath, emailFolder);
            Files.createDirectories(folderPath);

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path filePath = folderPath.resolve(fileName);

            Files.write(filePath, file.getBytes());

            return filePath.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to save photo: " + e.getMessage(), e);
        }
    }

}