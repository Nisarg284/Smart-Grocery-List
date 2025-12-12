package com.grocery.service;

import com.grocery.model.GroceryGroup;
import com.grocery.model.GroceryItem;
import com.grocery.model.User;
import com.grocery.dto.GroceryItemDTO;
import com.grocery.repository.GroceryItemRepository;
import com.grocery.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroceryService {

    @Autowired
    private GroceryItemRepository itemRepository;

    @Autowired
    private GroceryGroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public GroceryItem addItem(Long groupId, String itemName, String userEmail) {
    public GroceryItemDTO addItem(Long groupId, String itemName, String userEmail) {
                .orElseThrow(() -> new RuntimeException("Group not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        GroceryItem item = new GroceryItem();
        item.setName(itemName);
        item.setGroup(group);
        item.setAddedBy(user);
        item.setStatus(GroceryItem.Status.PENDING);

        return itemRepository.save(item);
        GroceryItem saved = itemRepository.save(item);
        return GroceryItemDTO.fromEntity(saved);
    @Transactional
    public GroceryItem toggleItemStatus(Long itemId) {
        GroceryItem item = itemRepository.findById(itemId)
    public GroceryItemDTO toggleItemStatus(Long itemId) {

        if (item.getStatus() == GroceryItem.Status.PENDING) {
            item.setStatus(GroceryItem.Status.BOUGHT);
        } else {
            item.setStatus(GroceryItem.Status.PENDING);
        }

        return itemRepository.save(item);
    }
        GroceryItem saved = itemRepository.save(item);
        return GroceryItemDTO.fromEntity(saved);
    public void deleteItem(Long itemId) {
        itemRepository.deleteById(itemId);
    }

    public String getShoppingNotificationMessage(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getName() + " is going shopping! Add your items now!";
    }
}
