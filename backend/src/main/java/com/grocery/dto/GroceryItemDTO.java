package com.grocery.dto;

import com.grocery.model.GroceryItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroceryItemDTO {
    private Long id;
    private String name;
    private String status;
    private Long groupId;
    private String addedByName;

    public static GroceryItemDTO fromEntity(GroceryItem item) {
        return new GroceryItemDTO(
                item.getId(),
                item.getName(),
                item.getStatus().toString(),
                item.getGroup().getId(),
                item.getAddedBy() != null ? item.getAddedBy().getName() : null
        );
    }
}

