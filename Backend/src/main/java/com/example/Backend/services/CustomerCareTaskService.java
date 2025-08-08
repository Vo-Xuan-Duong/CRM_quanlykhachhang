package com.example.Backend.services;

import com.example.Backend.dtos.customercare.CustomerCareTaskDto;
import com.example.Backend.models.Customer;
import com.example.Backend.models.CustomerCareTask;
import com.example.Backend.models.User;
import com.example.Backend.repositorys.CustomerCareTaskRepository;
import com.example.Backend.repositorys.CustomerRepository;
import com.example.Backend.repositorys.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerCareTaskService {

    private final CustomerCareTaskRepository taskRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public CustomerCareTaskDto createTask(CustomerCareTaskDto taskDto) {
        Customer customer = customerRepository.findById(taskDto.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        User assignedTo = null;
        if (taskDto.getAssignedToId() != null) {
            assignedTo = userRepository.findById(taskDto.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
        }

        CustomerCareTask task = CustomerCareTask.builder()
                .customer(customer)
                .title(taskDto.getTitle())
                .description(taskDto.getDescription())
                .type(CustomerCareTask.TaskType.valueOf(taskDto.getType()))
                .priority(CustomerCareTask.Priority.valueOf(taskDto.getPriority()))
                .dueDate(taskDto.getDueDate())
                .notes(taskDto.getNotes())
                .assignedTo(assignedTo)
                .status(CustomerCareTask.TaskStatus.PENDING)
                .build();

        CustomerCareTask saved = taskRepository.save(task);
        return convertToDto(saved);
    }

    public CustomerCareTaskDto updateTask(Long taskId, CustomerCareTaskDto taskDto) {
        CustomerCareTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (taskDto.getTitle() != null) task.setTitle(taskDto.getTitle());
        if (taskDto.getDescription() != null) task.setDescription(taskDto.getDescription());
        if (taskDto.getType() != null) task.setType(CustomerCareTask.TaskType.valueOf(taskDto.getType()));
        if (taskDto.getStatus() != null) task.setStatus(CustomerCareTask.TaskStatus.valueOf(taskDto.getStatus()));
        if (taskDto.getPriority() != null) task.setPriority(CustomerCareTask.Priority.valueOf(taskDto.getPriority()));
        if (taskDto.getDueDate() != null) task.setDueDate(taskDto.getDueDate());
        if (taskDto.getNotes() != null) task.setNotes(taskDto.getNotes());

        if (taskDto.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(taskDto.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
        }

        CustomerCareTask saved = taskRepository.save(task);
        return convertToDto(saved);
    }

    public CustomerCareTaskDto completeTask(Long taskId, String completionNotes) {
        CustomerCareTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.markCompleted(completionNotes);
        CustomerCareTask saved = taskRepository.save(task);
        return convertToDto(saved);
    }

    public CustomerCareTaskDto getTaskById(Long taskId) {
        CustomerCareTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return convertToDto(task);
    }

    public Page<CustomerCareTaskDto> getTasksByAssignedUser(Long userId, Pageable pageable) {
        Page<CustomerCareTask> tasks = taskRepository.findByAssignedToAndStatus(
                userId, CustomerCareTask.TaskStatus.PENDING, pageable);
        return tasks.map(this::convertToDto);
    }

    public Page<CustomerCareTaskDto> getTasksByCustomer(Long customerId, Pageable pageable) {
        Page<CustomerCareTask> tasks = taskRepository.findByCustomerIdOrderByCreatedAtDesc(customerId, pageable);
        return tasks.map(this::convertToDto);
    }

    public List<CustomerCareTaskDto> getOverdueTasks() {
        List<CustomerCareTask> overdueTasks = taskRepository.findOverdueTasks(LocalDateTime.now());
        return overdueTasks.stream()
                .map(this::convertToDto)
                .toList();
    }

    public List<CustomerCareTaskDto> getTasksDueSoon(int hours) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime soonThreshold = now.plusHours(hours);
        List<CustomerCareTask> tasks = taskRepository.findTasksDueSoon(now, soonThreshold);
        return tasks.stream()
                .map(this::convertToDto)
                .toList();
    }

    public List<CustomerCareTaskDto> getHighPriorityTasks() {
        List<CustomerCareTask> highPriorityTasks = taskRepository.findPendingTasksByPriority(CustomerCareTask.Priority.HIGH);
        List<CustomerCareTask> urgentTasks = taskRepository.findPendingTasksByPriority(CustomerCareTask.Priority.URGENT);

        List<CustomerCareTaskDto> result = highPriorityTasks.stream()
                .map(this::convertToDto)
                .collect(java.util.stream.Collectors.toList());

        result.addAll(urgentTasks.stream()
                .map(this::convertToDto)
                .toList());

        return result;
    }

    public void deleteTask(Long taskId) {
        CustomerCareTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        taskRepository.delete(task);
    }

    // Auto-generate tasks based on business rules
    public void generateBirthdayTasks() {
        // This would typically be called by a scheduled job
        // to create birthday greeting tasks for customers
        LocalDateTime today = LocalDateTime.now();
        // Implementation would query customers with birthdays today
        // and create birthday greeting tasks
    }

    public void generateWarrantyReminderTasks() {
        // This would create warranty reminder tasks
        // for products with warranties expiring soon
    }

    public void generateFollowUpTasks() {
        // This would create follow-up tasks
        // for recent purchases or completed orders
    }

    private CustomerCareTaskDto convertToDto(CustomerCareTask task) {
        return CustomerCareTaskDto.builder()
                .id(task.getId())
                .customerId(task.getCustomer().getId())
                .customerName(task.getCustomer().getFirstName() + " " + task.getCustomer().getLastName())
                .customerPhone(task.getCustomer().getPhoneNumber())
                .title(task.getTitle())
                .description(task.getDescription())
                .type(task.getType().name())
                .status(task.getStatus().name())
                .priority(task.getPriority().name())
                .dueDate(task.getDueDate())
                .completedAt(task.getCompletedAt())
                .notes(task.getNotes())
                .completionNotes(task.getCompletionNotes())
                .assignedToId(task.getAssignedTo() != null ? task.getAssignedTo().getId() : null)
                .assignedToName(task.getAssignedTo() != null ? task.getAssignedTo().getUsername() : null)
                .createdByName(task.getCreatedBy() != null ? task.getCreatedBy().getUsername() : null)
                .isOverdue(task.isOverdue())
                .daysUntilDue(task.getDaysUntilDue())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
