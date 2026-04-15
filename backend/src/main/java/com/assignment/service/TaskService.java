package com.assignment.service;

import com.assignment.dto.TaskDto;
import com.assignment.entity.Role;
import com.assignment.entity.Task;
import com.assignment.entity.User;
import com.assignment.repository.TaskRepository;
import com.assignment.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUser();
    }

    public List<TaskDto> getAllTasks() {
        User currentUser = getCurrentUser();
        List<Task> tasks;
        
        if (currentUser.getRole() == Role.ADMIN) {
            tasks = taskRepository.findAllByOrderByIdDesc();
        } else {
            tasks = taskRepository.findByUserOrderByIdDesc(currentUser);
        }
        
        return tasks.stream().map(TaskDto::fromEntity).collect(Collectors.toList());
    }

    public TaskDto createTask(TaskDto request) {
        User currentUser = getCurrentUser();
        
        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : "PENDING")
                .user(currentUser)
                .build();
                
        return TaskDto.fromEntity(taskRepository.save(task));
    }

    public TaskDto updateTask(Long id, TaskDto request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
                
        verifyAccess(task);
        
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        
        return TaskDto.fromEntity(taskRepository.save(task));
    }

    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
                
        verifyAccess(task);
        
        taskRepository.delete(task);
    }
    
    private void verifyAccess(Task task) {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.ADMIN && !task.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You do not have permission to access this task");
        }
    }
}
