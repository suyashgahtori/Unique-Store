package org.example.repository;

import jakarta.persistence.LockModeType;
import org.example.model.StoreOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface StoreOrderRepository extends JpaRepository<StoreOrder, Long> {
    boolean existsByCustomerEmailIgnoreCaseAndStatusNot(String customerEmail, String status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from StoreOrder o where o.id = :id")
    Optional<StoreOrder> findByIdForUpdate(@Param("id") Long id);
}
