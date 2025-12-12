package com.grocery.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "grocery_items")
@Data
@NoArgsConstructor
public class GroceryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDING;

    // Legacy column support
    @Column(name = "completed", nullable = false)
    private boolean completed = false;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private GroceryGroup group;

    @ManyToOne
    @JoinColumn(name = "added_by_user_id")
    private User addedBy;

    public enum Status {
        PENDING,
        BOUGHT
    }
}
