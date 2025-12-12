package com.grocery.repository;

import com.grocery.model.GroceryGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GroceryGroupRepository extends JpaRepository<GroceryGroup, Long> {
    Optional<GroceryGroup> findByInviteCode(String inviteCode);
}
