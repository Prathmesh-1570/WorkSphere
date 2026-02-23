package com.worksphere.service;

import com.worksphere.model.Task;
import java.util.List;
import java.util.Optional;

public interface TaskService {
    Task createTask(Task task);
    Optional<Task> getTaskById(String id);
    List<Task> getAllTasks();
    List<Task> getTasksByUserId(String userId);
    Task updateTask(String id, Task task);
    void deleteTask(String id);
    Task updateTaskStatus(String id, String status);
}
