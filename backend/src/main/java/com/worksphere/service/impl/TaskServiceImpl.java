package com.worksphere.service.impl;

import com.worksphere.model.Task;
import com.worksphere.repository.TaskRepository;
import com.worksphere.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public Task createTask(Task task) {
        if (task.getStatus() == null) {
            task.setStatus("Pending");
        }
        return taskRepository.save(task);
    }

    @Override
    public Optional<Task> getTaskById(String id) {
        return taskRepository.findById(id);
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @Override
    public List<Task> getTasksByUserId(String userId) {
        return taskRepository.findByUserIdOrderByDeadlineAsc(userId);
    }

    @Override
    public Task updateTask(String id, Task task) {
        Optional<Task> existingTask = taskRepository.findById(id);
        if (existingTask.isPresent()) {
            Task updated = existingTask.get();
            updated.setTitle(task.getTitle());
            updated.setDescription(task.getDescription());
            updated.setUserId(task.getUserId());
            updated.setAssignedBy(task.getAssignedBy());
            updated.setDeadline(task.getDeadline());
            updated.setStatus(task.getStatus());
            updated.setPriority(task.getPriority());
            updated.setCategory(task.getCategory());
            return taskRepository.save(updated);
        }
        throw new RuntimeException("Task not found with id: " + id);
    }

    @Override
    public void deleteTask(String id) {
        taskRepository.deleteById(id);
    }

    @Override
    public Task updateTaskStatus(String id, String status) {
        Optional<Task> existingTask = taskRepository.findById(id);
        if (existingTask.isPresent()) {
            Task task = existingTask.get();
            task.setStatus(status);
            return taskRepository.save(task);
        }
        throw new RuntimeException("Task not found with id: " + id);
    }
}
