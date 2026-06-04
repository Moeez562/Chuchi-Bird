
import pygame
import random
import sys

pygame.init()

# Game settings
WIDTH, HEIGHT = 400, 600
FPS = 60

# Colors
WHITE = (255, 255, 255)
BLUE = (0, 180, 255)
GREEN = (0, 200, 0)
YELLOW = (255, 255, 0)

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Flappy Bird")
clock = pygame.time.Clock()
font = pygame.font.SysFont("Arial", 24)

class Bird:
    def __init__(self):
        self.x = 60
        self.y = HEIGHT // 2
        self.radius = 15
        self.velocity = 0
        self.gravity = 0.5
        self.jump_strength = -8

    def jump(self):
        self.velocity = self.jump_strength

    def update(self):
        self.velocity += self.gravity
        self.y += self.velocity

    def draw(self):
        pygame.draw.circle(screen, YELLOW, (self.x, int(self.y)), self.radius)

class Pipe:
    def __init__(self):
        self.x = WIDTH
        self.width = 60
        self.gap = 150
        self.top_height = random.randint(50, HEIGHT - self.gap - 50)
        self.passed = False

    def update(self):
        self.x -= 4

    def draw(self):
        pygame.draw.rect(screen, GREEN, (self.x, 0, self.width, self.top_height))
        pygame.draw.rect(
            screen,
            GREEN,
            (self.x, self.top_height + self.gap, self.width, HEIGHT)
        )

    def collide(self, bird):
        bird_left = bird.x - bird.radius
        bird_right = bird.x + bird.radius

        if bird_right > self.x and bird_left < self.x + self.width:
            if bird.y - bird.radius < self.top_height or \
               bird.y + bird.radius > self.top_height + self.gap:
                return True
        return False

def reset_game():
    return Bird(), [], 0, False

def main():
    bird, pipes, score, game_over = reset_game()

    while True:
        clock.tick(FPS)
        screen.fill(BLUE)

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()

            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                if game_over:
                    bird, pipes, score, game_over = reset_game()
                else:
                    bird.jump()

        if not game_over:
            bird.update()

            if len(pipes) == 0 or pipes[-1].x < WIDTH - 200:
                pipes.append(Pipe())

            for pipe in pipes[:]:
                pipe.update()

                if pipe.collide(bird):
                    game_over = True

                if pipe.x + pipe.width < 0:
                    pipes.remove(pipe)

                if not pipe.passed and pipe.x + pipe.width < bird.x:
                    pipe.passed = True
                    score += 1

            if bird.y - bird.radius <= 0 or bird.y + bird.radius >= HEIGHT:
                game_over = True

        bird.draw()
        for pipe in pipes:
            pipe.draw()

        score_text = font.render(f"Score: {score}", True, WHITE)
        screen.blit(score_text, (10, 10))

        if game_over:
            msg = font.render("Game Over! Press SPACE", True, WHITE)
            screen.blit(msg, (70, HEIGHT // 2))

        pygame.display.flip()

main()
