package com.example.customerservice.service;

import com.example.customerservice.client.OrderClient;
import com.example.customerservice.dto.*;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.repository.CustomerRepository;
import com.example.customerservice.exception.ResourceNotFoundException;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class CustomerService {
    private final CustomerRepository repository;
    private final OrderClient orders;
    public CustomerService(CustomerRepository repository, OrderClient orders) {
        this.repository = repository; this.orders = orders;
    }
    private Customer find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
    }
    public List<CustomerResponse> getAll() { return repository.findAll().stream().map(this::response).toList(); }
    public CustomerResponse getById(Long id) { return response(find(id)); }
    public PageResponse<CustomerResponse> search(String q, Boolean active, int page, int size) {
        Specification<Customer> spec = (r, query, cb) -> {
            var p = new ArrayList<jakarta.persistence.criteria.Predicate>();
            if (q != null && !q.isBlank()) {
                String term = "%" + q.trim().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
                p.add(cb.or(cb.like(cb.lower(r.get("name")), term, '!'),
                        cb.like(cb.lower(r.get("email")), term, '!'), cb.like(r.get("phone"), term, '!')));
            }
            if (active != null) p.add(cb.equal(r.get("active"), active));
            return cb.and(p.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
        var result = repository.findAll(spec, PageRequest.of(page, size, Sort.by("id").descending())).map(this::response);
        return PageResponse.of(result);
    }
    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        var customer = new Customer(); apply(customer, request); return response(repository.save(customer));
    }
    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        var customer = find(id); apply(customer, request); return response(repository.save(customer));
    }
    @Transactional
    public void delete(Long id) {
        Customer customer = find(id);
        if (orders.hasOrders(id)) throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Khách hàng đang có đơn hoặc giỏ hàng; hãy ngừng hoạt động thay vì xóa");
        repository.delete(customer);
    }
    private void apply(Customer customer, CustomerRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (repository.existsByEmailIgnoreCaseAndIdNot(email, customer.getId() == null ? 0L : customer.getId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email khách hàng đã tồn tại");
        customer.setName(request.name().trim()); customer.setEmail(email);
        customer.setPhone(request.phone().trim()); customer.setAddress(request.address().trim());
        customer.setActive(request.active());
    }
    private CustomerResponse response(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getEmail(), c.getPhone(), c.getAddress(), c.getActive());
    }
}
