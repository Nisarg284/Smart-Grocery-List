package com.grocery.controller;

import com.grocery.model.GroceryGroup;
import com.grocery.model.User;
import com.grocery.repository.GroceryGroupRepository;
import com.grocery.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/groups")
public class GroceryGroupController {

    @Autowired
    GroceryGroupRepository groupRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping
    public List<GroceryGroup> getUserGroups(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return groupRepository.findAll().stream()
                .filter(g -> g.getMembers().contains(user))
                .toList();
    }

    @PostMapping
    public GroceryGroup createGroup(@RequestBody GroceryGroup group, @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        group.getMembers().add(user);
        return groupRepository.save(group);
    }

    @PostMapping("/join")
    public ResponseEntity<?> joinGroup(@RequestParam String code, @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        GroceryGroup group = groupRepository.findByInviteCode(code)
                .orElseThrow(() -> new RuntimeException("Invalid invite code"));

        group.getMembers().add(user);
        groupRepository.save(group);
        return ResponseEntity.ok(group);
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<?> getGroup(@PathVariable Long groupId) {
        return ResponseEntity.ok(groupRepository.findById(groupId).orElseThrow());
    }
}
