package com.example.Backend.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.models.Tag;
import com.example.Backend.services.TagService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    @PostMapping
    @PreAuthorize("hasAuthority('TAG_CREATE')")
    public ResponseEntity<Tag> create(@RequestParam String name, @RequestParam(required = false) String color) {
        return ResponseEntity.ok(tagService.createTag(name, color));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('TAG_UPDATE')")
    public ResponseEntity<Tag> update(@PathVariable Long id, @RequestParam(required = false) String name,
                                      @RequestParam(required = false) String color) {
        return ResponseEntity.ok(tagService.updateTag(id, name, color));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('TAG_DELETE')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tagService.deleteTag(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @PreAuthorize("hasAuthority('TAG_VIEW')")
    public ResponseEntity<List<Tag>> list() {
        return ResponseEntity.ok(tagService.listTags());
    }
}


