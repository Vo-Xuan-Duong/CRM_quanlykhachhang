package com.example.Backend.services;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.Backend.models.User;
import com.example.Backend.repositorys.UserRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PermissionLoaderService permissionLoaderService;

    public CustomUserDetailsService(UserRepository userRepository, PermissionLoaderService permissionLoaderService) {
        this.userRepository = userRepository;
        this.permissionLoaderService = permissionLoaderService;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        User user = userRepository.findByUsernameWithRolesAndPermissions(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        // Load both roles and permissions into authorities
        List<org.springframework.security.core.authority.SimpleGrantedAuthority> authorities = new ArrayList<>();
        
        // Add roles as authorities
        user.getRoles().forEach(role -> {
            authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + role.getCode()));
            
            // Load permissions for this role using the service
            Set<String> permissions = permissionLoaderService.loadPermissionsForRole(role.getCode());
            permissions.forEach(permissionCode -> {
                authorities.add(new org.springframework.security.core.authority.SimpleGrantedAuthority(permissionCode));
            });
        });

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                authorities
        );
    }
}
