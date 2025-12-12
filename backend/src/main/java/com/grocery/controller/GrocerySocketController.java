package com.grocery.controller;

import com.grocery.model.GroceryItem;
import com.grocery.dto.GroceryItemDTO;
import com.grocery.service.GroceryService;
import lombok.Data;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class GrocerySocketController {

    @Autowired
    private GroceryService groceryService;

    @Autowired
    private com.grocery.repository.UserRepository userRepository;

    @MessageMapping("/list/{groupId}/add")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent addItem(@DestinationVariable Long groupId, ItemRequest request, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized: User must be logged in to add items");
        }
        GroceryItemDTO saved = groceryService.addItem(groupId, request.getName(), principal.getName());
        return new SocketEvent("ADD", saved);
    }

    @MessageMapping("/list/{groupId}/toggle")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent toggleItem(@DestinationVariable Long groupId, Long itemId) {
        GroceryItemDTO saved = groceryService.toggleItemStatus(itemId);
        return new SocketEvent("UPDATE", saved);
    }

    @MessageMapping("/list/{groupId}/delete")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent deleteItem(@DestinationVariable Long groupId, Long itemId) {
        groceryService.deleteItem(itemId);
        return new SocketEvent("DELETE", itemId);
    }

    @MessageMapping("/list/{groupId}/shop")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent notifyShopping(@DestinationVariable Long groupId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized: User must be logged in to notify shopping");
        }
        String message = groceryService.getShoppingNotificationMessage(principal.getName());
        return new SocketEvent("NOTIFICATION", message);
    }

    @MessageMapping("/list/{groupId}/join")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent joinGroup(@DestinationVariable Long groupId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized: User must be logged in to join group");
        }
        String name = userRepository.findByEmail(principal.getName()).map(com.grocery.model.User::getName)
                .orElse(principal.getName());
        return new SocketEvent("JOIN", name);
    }

    @MessageMapping("/list/{groupId}/typing")
    @SendTo("/topic/list/{groupId}")
    public SocketEvent typing(@DestinationVariable Long groupId, Principal principal) {
        if (principal == null) {
            return null;
        }
        String name = userRepository.findByEmail(principal.getName()).map(com.grocery.model.User::getName)
                .orElse(principal.getName());
        return new SocketEvent("TYPING", name);
    }

    @Data
    static class ItemRequest {
        private String name;
    }

    @Data
    @AllArgsConstructor
    static class SocketEvent {
        private String type; // ADD, UPDATE, DELETE, NOTIFICATION
        private Object payload;
    }
}
