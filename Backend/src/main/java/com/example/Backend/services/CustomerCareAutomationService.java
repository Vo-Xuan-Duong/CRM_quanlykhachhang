package com.example.Backend.services;

import com.example.Backend.models.Customer;
import com.example.Backend.models.CustomerCareTask;
import com.example.Backend.models.CustomerLoyalty;
import com.example.Backend.models.Order;
import com.example.Backend.repositorys.CustomerCareTaskRepository;
import com.example.Backend.repositorys.CustomerRepository;
import com.example.Backend.repositorys.OrderRepository;
import com.example.Backend.repositorys.CustomerLoyaltyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class CustomerCareAutomationService {

    private final CustomerRepository customerRepository;
    private final CustomerCareTaskRepository taskRepository;
    private final OrderRepository orderRepository;
    private final CustomerLoyaltyRepository loyaltyRepository;

    /**
     * Tự động tạo task chúc mừng sinh nhật khách hàng
     * Chạy hằng ngày vào lúc 8:00 AM
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void createBirthdayTasks() {
        log.info("Starting birthday task creation process...");

        LocalDate today = LocalDate.now();

        // Tìm khách hàng có sinh nhật hôm nay
        List<Customer> birthdayCustomers = customerRepository.findAll().stream()
                .filter(customer -> customer.getDateOfBirth() != null)
                .filter(customer -> customer.getDateOfBirth().getMonthValue() == today.getMonthValue()
                                 && customer.getDateOfBirth().getDayOfMonth() == today.getDayOfMonth())
                .filter(customer -> customer.getStatus() == Customer.CustomerStatus.ACTIVE)
                .toList();

        for (Customer customer : birthdayCustomers) {
            // Kiểm tra xem đã tạo task sinh nhật cho khách hàng này chưa
            boolean taskExists = taskRepository.findByTypeAndDateRange(
                    CustomerCareTask.TaskType.BIRTHDAY_GREETING,
                    today.atStartOfDay(),
                    today.plusDays(1).atStartOfDay()
            ).stream().anyMatch(task -> task.getCustomer().getId().equals(customer.getId()));

            if (!taskExists) {
                CustomerCareTask birthdayTask = CustomerCareTask.builder()
                        .customer(customer)
                        .title("Chúc mừng sinh nhật khách hàng")
                        .description("Gửi lời chúc sinh nhật và ưu đãi đặc biệt cho khách hàng "
                                   + customer.getFirstName() + " " + customer.getLastName())
                        .type(CustomerCareTask.TaskType.BIRTHDAY_GREETING)
                        .priority(CustomerCareTask.Priority.MEDIUM)
                        .status(CustomerCareTask.TaskStatus.PENDING)
                        .dueDate(today.atTime(18, 0)) // Đến 6PM
                        .notes("Khách hàng sinh nhật hôm nay. Cân nhắc tặng voucher hoặc ưu đãi đặc biệt.")
                        .build();

                taskRepository.save(birthdayTask);
                log.info("Created birthday task for customer: {} {}",
                        customer.getFirstName(), customer.getLastName());
            }
        }

        log.info("Birthday task creation process completed. Created tasks for {} customers",
                birthdayCustomers.size());
    }

    /**
     * Tự động tạo task theo dõi khách hàng sau khi mua hàng
     * Chạy hằng ngày vào lúc 9:00 AM
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void createFollowUpTasks() {
        log.info("Starting follow-up task creation process...");

        // Tìm đơn hàng hoàn thành 3 ngày trước
        LocalDateTime threeDaysAgo = LocalDateTime.now().minusDays(3);
        LocalDateTime fourDaysAgo = LocalDateTime.now().minusDays(4);

        List<Order> recentOrders = orderRepository.findByCreatedAtBetween(fourDaysAgo, threeDaysAgo)
                .stream()
                .filter(order -> order.getStatus() == Order.OrderStatus.DELIVERED)
                .toList();

        for (Order order : recentOrders) {
            // Kiểm tra xem đã tạo follow-up task cho đơn hàng này chưa
            boolean taskExists = taskRepository.findByCustomerId(order.getCustomer().getId())
                    .stream()
                    .anyMatch(task -> task.getType() == CustomerCareTask.TaskType.FOLLOW_UP_CALL
                             && task.getCreatedAt().isAfter(order.getCreatedAt()));

            if (!taskExists) {
                CustomerCareTask followUpTask = CustomerCareTask.builder()
                        .customer(order.getCustomer())
                        .title("Theo dõi hài lòng sau mua hàng")
                        .description("Gọi điện hỏi thăm mức độ hài lòng của khách hàng về sản phẩm đã mua. " +
                                   "Đơn hàng: " + order.getOrderNumber())
                        .type(CustomerCareTask.TaskType.FOLLOW_UP_CALL)
                        .priority(CustomerCareTask.Priority.MEDIUM)
                        .status(CustomerCareTask.TaskStatus.PENDING)
                        .dueDate(LocalDateTime.now().plusDays(2))
                        .notes("Khách hàng đã mua hàng 3 ngày trước. Kiểm tra mức độ hài lòng và hỗ trợ nếu cần.")
                        .build();

                taskRepository.save(followUpTask);
                log.info("Created follow-up task for customer: {} {}, Order: {}",
                        order.getCustomer().getFirstName(),
                        order.getCustomer().getLastName(),
                        order.getOrderNumber());
            }
        }

        log.info("Follow-up task creation process completed. Processed {} orders", recentOrders.size());
    }

    /**
     * Tự động tạo task thu hồi khách hàng không hoạt động
     * Chạy hằng tuần vào Chủ nhật lúc 10:00 AM
     */
    @Scheduled(cron = "0 0 10 * * SUN")
    public void createWinbackTasks() {
        log.info("Starting winback task creation process...");

        // Tìm khách hàng không mua hàng trong 90 ngày
        List<CustomerLoyalty> inactiveCustomers = loyaltyRepository.findInactiveCustomers(
                LocalDateTime.now().minusDays(90));

        for (CustomerLoyalty loyalty : inactiveCustomers) {
            Customer customer = loyalty.getCustomer();

            // Chỉ tạo task cho khách hàng VIP hoặc có chi tiêu cao
            if (loyalty.getTier() == CustomerLoyalty.LoyaltyTier.VIP ||
                loyalty.getTier() == CustomerLoyalty.LoyaltyTier.PLATINUM ||
                loyalty.getTotalSpent().doubleValue() >= 5_000_000) {

                // Kiểm tra xem đã tạo winback task trong 30 ngày qua chưa
                boolean recentTaskExists = taskRepository.findByCustomerId(customer.getId())
                        .stream()
                        .anyMatch(task -> task.getType() == CustomerCareTask.TaskType.WINBACK_CONTACT
                                 && task.getCreatedAt().isAfter(LocalDateTime.now().minusDays(30)));

                if (!recentTaskExists) {
                    CustomerCareTask winbackTask = CustomerCareTask.builder()
                            .customer(customer)
                            .title("Thu hồi khách hàng thân thiết")
                            .description("Liên hệ khách hàng " + loyalty.getTier().name() +
                                       " không hoạt động. Tổng chi tiêu: " +
                                       loyalty.getTotalSpent() + " VND")
                            .type(CustomerCareTask.TaskType.WINBACK_CONTACT)
                            .priority(CustomerCareTask.Priority.HIGH)
                            .status(CustomerCareTask.TaskStatus.PENDING)
                            .dueDate(LocalDateTime.now().plusDays(7))
                            .notes("Khách hàng thân thiết không mua hàng trong 90 ngày. " +
                                  "Cân nhắc tặng ưu đãi đặc biệt để thu hồi.")
                            .build();

                    taskRepository.save(winbackTask);
                    log.info("Created winback task for customer: {} {}, Tier: {}",
                            customer.getFirstName(), customer.getLastName(), loyalty.getTier());
                }
            }
        }

        log.info("Winback task creation process completed.");
    }

    /**
     * Tự động tạo task khảo sát hài lòng định kỳ
     * Chạy vào ngày 1 và 15 hàng tháng lúc 11:00 AM
     */
    @Scheduled(cron = "0 0 11 1,15 * *")
    public void createSatisfactionSurveyTasks() {
        log.info("Starting satisfaction survey task creation process...");

        // Tìm khách hàng VIP và Platinum để gửi khảo sát
        List<CustomerLoyalty> vipCustomers = loyaltyRepository.findByTier(CustomerLoyalty.LoyaltyTier.VIP);
        List<CustomerLoyalty> platinumCustomers = loyaltyRepository.findByTier(CustomerLoyalty.LoyaltyTier.PLATINUM);

        vipCustomers.addAll(platinumCustomers);

        for (CustomerLoyalty loyalty : vipCustomers) {
            Customer customer = loyalty.getCustomer();

            // Kiểm tra xem đã tạo survey task trong 60 ngày qua chưa
            boolean recentSurveyExists = taskRepository.findByCustomerId(customer.getId())
                    .stream()
                    .anyMatch(task -> task.getType() == CustomerCareTask.TaskType.SATISFACTION_SURVEY
                             && task.getCreatedAt().isAfter(LocalDateTime.now().minusDays(60)));

            if (!recentSurveyExists) {
                CustomerCareTask surveyTask = CustomerCareTask.builder()
                        .customer(customer)
                        .title("Khảo sát hài lòng khách hàng thân thiết")
                        .description("Gửi khảo sát mức độ hài lòng và góp ý cải thiện dịch vụ " +
                                   "cho khách hàng " + loyalty.getTier().name())
                        .type(CustomerCareTask.TaskType.SATISFACTION_SURVEY)
                        .priority(CustomerCareTask.Priority.MEDIUM)
                        .status(CustomerCareTask.TaskStatus.PENDING)
                        .dueDate(LocalDateTime.now().plusDays(5))
                        .notes("Khách hàng thân thiết cần được khảo sát định kỳ để cải thiện dịch vụ.")
                        .build();

                taskRepository.save(surveyTask);
                log.info("Created satisfaction survey task for customer: {} {}",
                        customer.getFirstName(), customer.getLastName());
            }
        }

        log.info("Satisfaction survey task creation process completed. Processed {} VIP customers",
                vipCustomers.size());
    }

    /**
     * Thủ công tạo task chăm sóc khách hàng
     */
    public void createCustomCareTask(Long customerId, CustomerCareTask.TaskType taskType,
                                   String title, String description,
                                   CustomerCareTask.Priority priority, int daysUntilDue) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        CustomerCareTask task = CustomerCareTask.builder()
                .customer(customer)
                .title(title)
                .description(description)
                .type(taskType)
                .priority(priority)
                .status(CustomerCareTask.TaskStatus.PENDING)
                .dueDate(LocalDateTime.now().plusDays(daysUntilDue))
                .build();

        taskRepository.save(task);
        log.info("Created custom care task for customer: {} {}",
                customer.getFirstName(), customer.getLastName());
    }

    /**
     * Tạo task chăm sóc sau khi khách hàng nâng cấp tier
     */
    public void createTierUpgradeTask(Long customerId, CustomerLoyalty.LoyaltyTier newTier) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        String tierName = switch (newTier) {
            case SILVER -> "Bạc";
            case GOLD -> "Vàng";
            case PLATINUM -> "Bạch Kim";
            case VIP -> "VIP";
            default -> newTier.name();
        };

        CustomerCareTask task = CustomerCareTask.builder()
                .customer(customer)
                .title("Chúc mừng nâng cấp hạng thành viên")
                .description("Chúc mừng khách hàng nâng cấp lên hạng " + tierName +
                           ". Giới thiệu các đặc quyền và ưu đãi mới.")
                .type(CustomerCareTask.TaskType.LOYALTY_REWARD)
                .priority(CustomerCareTask.Priority.HIGH)
                .status(CustomerCareTask.TaskStatus.PENDING)
                .dueDate(LocalDateTime.now().plusDays(1))
                .notes("Khách hàng vừa nâng cấp hạng thành viên. " +
                      "Cần liên hệ ngay để chúc mừng và giới thiệu quyền lợi mới.")
                .build();

        taskRepository.save(task);
        log.info("Created tier upgrade task for customer: {} {}, New tier: {}",
                customer.getFirstName(), customer.getLastName(), newTier);
    }
}
